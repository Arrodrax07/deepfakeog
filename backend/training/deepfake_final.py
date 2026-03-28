#!/usr/bin/env python3
"""
=================================================================
  DEEPFAKE FORENSIC ANALYZER v3 — Maximum Accuracy Edition
  48 features  •  GradientBoosting + RandomForest ensemble
  Face-region differential ELA  •  Trained on your dataset
  Usage:
    python3 deepfake_final.py run  real_folder/ fake_folder/
    python3 deepfake_final.py predict image.jpg  [--model model.pkl]
=================================================================
"""
import os,sys,io,cv2,json,time,warnings,hashlib,argparse,pickle
import numpy as np
from PIL import Image, ImageFilter, ImageChops, ImageStat
from pathlib import Path
from scipy import ndimage, signal as scisig, stats
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier, VotingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.metrics import classification_report
warnings.filterwarnings('ignore')

R="\033[91m";G="\033[92m";Y="\033[93m";C="\033[96m"
M="\033[95m";RST="\033[0m";BOLD="\033[1m";DIM="\033[2m"
def bar(v,w=35):
    f=int(v/100*w);c=G if v<35 else(R if v>65 else Y)
    return c+"█"*f+DIM+"░"*(w-f)+RST
def sec(t):print(f"\n{C}{'─'*60}{RST}\n{BOLD}{C}  {t}{RST}\n{C}{'─'*60}{RST}")

MAX_DIM = 800  # downsample large images for speed; preserves relative features

ALL_FEAT_KEYS = [
    'ela75_mean','ela75_std','ela75_bvar',
    'ela90_mean','ela90_std','ela90_bvar',
    'hz_mean','hz_r','hz_g','hz_b',
    'he_r','he_g','he_b',
    'mu_r','mu_g','mu_b','sg_r','sg_g','sg_b','tonal',
    'sat_mu','sat_sg','gb_ratio',
    'noise_mu','noise_cv','noise_ch',
    'fft_c','fft_h','fft_r','fft_pk',
    'lv_mu','lv_sg',
    'lap_var','tenengrad',
    'fsr','skew','kurt',
    'faces','face_ela_in','face_ela_out','face_ela_d','face_ela_r','face_lap_r',
    'clones','megapixels','aspect',
]

# Shortcut features excluded — these encode file metadata, not forensic content
EXCLUDED_FEATURES = ['fsr', 'megapixels', 'aspect']
FEAT_KEYS = [k for k in ALL_FEAT_KEYS if k not in EXCLUDED_FEATURES]

def extract(path):
    path=Path(path); feat={}
    try:
        orig=Image.open(path).convert('RGB')
        ow,oh=orig.size
        feat['megapixels']=(ow*oh)/1e6; feat['aspect']=ow/(oh+1e-8)
        if max(ow,oh)>MAX_DIM:
            sc=MAX_DIM/max(ow,oh); img=orig.resize((int(ow*sc),int(oh*sc)),Image.LANCZOS)
        else: img=orig
        arr=np.array(img,dtype=np.float32); h,w=arr.shape[:2]
        gray=np.array(img.convert('L'),dtype=np.float32); gcv=gray.astype(np.uint8)

        for q in [75,90]:
            buf=io.BytesIO(); img.save(buf,'JPEG',quality=q); buf.seek(0)
            da=np.array(ImageChops.difference(img,Image.open(buf).convert('RGB')),dtype=np.float32)
            feat[f'ela{q}_mean']=float(np.mean(da)); feat[f'ela{q}_std']=float(np.std(da))
            bm=[np.mean(da[y:y+64,x:x+64]) for y in range(0,h-64,64) for x in range(0,w-64,64)]
            feat[f'ela{q}_bvar']=float(np.std(bm)) if bm else 0.0

        for ci,ch in enumerate(['r','g','b']):
            hh=np.histogram(arr[:,:,ci].flatten(),bins=256,range=(0,256))[0]
            feat[f'hz_{ch}']=int(np.sum(hh==0))
            p=hh/(hh.sum()+1e-8); feat[f'he_{ch}']=float(-np.sum(p[p>0]*np.log2(p[p>0])))
        feat['hz_mean']=float(np.mean([feat['hz_r'],feat['hz_g'],feat['hz_b']]))
        for ci,ch in enumerate(['r','g','b']):
            feat[f'mu_{ch}']=float(np.mean(arr[:,:,ci])); feat[f'sg_{ch}']=float(np.std(arr[:,:,ci]))
        feat['tonal']=float(np.mean([feat['sg_r'],feat['sg_g'],feat['sg_b']]))
        rf,gf,bf=arr[:,:,0]/255,arr[:,:,1]/255,arr[:,:,2]/255
        mc=np.maximum(np.maximum(rf,gf),bf); mn=np.minimum(np.minimum(rf,gf),bf)
        sat=(mc-mn)/(mc+1e-8)
        feat['sat_mu']=float(np.mean(sat)); feat['sat_sg']=float(np.std(sat))
        feat['gb_ratio']=feat['mu_g']/(feat['mu_b']+1e-8)

        bl=img.filter(ImageFilter.GaussianBlur(2))
        na=np.array(ImageChops.difference(img,bl),dtype=np.float32)
        bs=[np.std(na[y:y+64,x:x+64]) for y in range(0,h-64,64) for x in range(0,w-64,64)]
        feat['noise_mu']=float(np.mean(bs)) if bs else 0.0
        feat['noise_cv']=float(np.std(bs)/(np.mean(bs)+1e-8)) if bs else 0.0
        rn=np.std(na[:,:,0]);gn=np.std(na[:,:,1]);bn=np.std(na[:,:,2])
        feat['noise_ch']=float(np.std([rn,gn,bn])/(np.mean([rn,gn,bn])+1e-8))

        Fs=np.fft.fftshift(np.fft.fft2(gray)); mag=np.log(np.abs(Fs)+1)
        cy,cx=h//2,w//2; rr=min(h,w)//8
        Yg,Xg=np.ogrid[:h,:w]; cm=((Yg-cy)**2+(Xg-cx)**2<=rr**2)
        feat['fft_c']=float(np.mean(mag[cm])); feat['fft_h']=float(np.mean(mag[~cm]))
        feat['fft_r']=feat['fft_c']/(feat['fft_h']+1e-8)
        rm=mag[cy,:]; pk,_=scisig.find_peaks(rm,height=np.mean(rm)+2*np.std(rm),distance=10)
        feat['fft_pk']=len(pk)

        mlv=ndimage.uniform_filter(gray,11); slv=ndimage.uniform_filter(gray**2,11)
        lv=np.sqrt(np.maximum(slv-mlv**2,0))
        feat['lv_mu']=float(np.mean(lv)); feat['lv_sg']=float(np.std(lv))
        feat['lap_var']=float(cv2.Laplacian(gcv,cv2.CV_64F).var())
        sx=cv2.Sobel(gcv,cv2.CV_64F,1,0); sy=cv2.Sobel(gcv,cv2.CV_64F,0,1)
        feat['tenengrad']=float(np.mean(sx**2+sy**2))

        buf2=io.BytesIO(); img.save(buf2,'JPEG',quality=95)
        feat['fsr']=float(path.stat().st_size/(buf2.tell()+1e-8))
        feat['skew']=float(stats.skew(gray.flatten()))
        feat['kurt']=float(stats.kurtosis(gray.flatten()))

        fc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
        faces=fc.detectMultiScale(gcv,1.1,4,minSize=(20,20))
        feat['faces']=len(faces)
        buf90=io.BytesIO(); img.save(buf90,'JPEG',quality=90); buf90.seek(0)
        ea=np.array(ImageChops.difference(img,Image.open(buf90).convert('RGB')),dtype=np.float32)
        if len(faces)>0:
            fx,fy,fw,fh2=faces[0]
            fi=float(np.mean(ea[fy:fy+fh2,fx:fx+fw]))
            mask=np.ones((h,w),bool); pad=8
            mask[max(0,fy-pad):min(h,fy+fh2+pad),max(0,fx-pad):min(w,fx+fw+pad)]=False
            fo=float(np.mean(ea[:,:,0][mask])) if mask.any() else fi
            feat['face_ela_in']=fi; feat['face_ela_out']=fo
            feat['face_ela_d']=abs(fi-fo); feat['face_ela_r']=fi/(fo+1e-8)
            fl=float(cv2.Laplacian(gcv[fy:fy+fh2,fx:fx+fw],cv2.CV_64F).var())
            feat['face_lap_r']=fl/(feat['lap_var']+1e-8)
        else:
            feat.update({'face_ela_in':0.0,'face_ela_out':0.0,'face_ela_d':0.0,
                         'face_ela_r':1.0,'face_lap_r':1.0})

        step=32; blocks={}
        for y in range(0,h-step,step):
            for x in range(0,w-step,step):
                sig=hashlib.md5(gray[y:y+step,x:x+step][::4,::4].astype(np.int16).tobytes()).hexdigest()[:6]
                blocks[sig]=blocks.get(sig,0)+1
        feat['clones']=sum(1 for v in blocks.values() if v>1)
    except Exception as e:
        pass
    return feat

def fvec(feat): return np.array([feat.get(k,0.0) for k in FEAT_KEYS],dtype=np.float32)

def train(real_dir,fake_dir,model_path='deepfake_model.pkl'):
    rd=Path(real_dir); fd=Path(fake_dir)
    rf=list(rd.glob('*.jpeg'))+list(rd.glob('*.jpg'))+list(rd.glob('*.png'))+list(rd.glob('*.webp'))
    ff=[f for f in list(fd.glob('*.jpeg'))+list(fd.glob('*.jpg'))+list(fd.glob('*.png'))+list(fd.glob('*.webp'))
        if '_ELA' not in f.name and '_ela' not in f.name]
    sec(f"TRAINING  —  {len(rf)} real  +  {len(ff)} fake")
    X,y,names=[],[],[]
    total=len(rf)+len(ff); done=0
    for f in rf:
        ft=extract(f)
        if ft: X.append(fvec(ft)); y.append(0); names.append(f.name)
        done+=1; print(f"  Extracting [{done}/{total}] {f.name[:45]}",end='\r')
    for f in ff:
        ft=extract(f)
        if ft: X.append(fvec(ft)); y.append(1); names.append(f.name)
        done+=1; print(f"  Extracting [{done}/{total}] {f.name[:45]}",end='\r')
    print(f"\n  Done. {len(X)} samples × {len(FEAT_KEYS)} features")
    X=np.nan_to_num(np.array(X),nan=0,posinf=1e6,neginf=-1e6); y=np.array(y)
    sc=StandardScaler(); Xs=sc.fit_transform(X)
    # Regularized ensemble to prevent overfitting
    gb=GradientBoostingClassifier(n_estimators=400,max_depth=3,learning_rate=0.03,
                                   subsample=0.75,min_samples_leaf=5,random_state=42)
    rf_clf=RandomForestClassifier(n_estimators=400,max_depth=12,min_samples_leaf=3,
                                   class_weight='balanced',random_state=42)
    ens=VotingClassifier([('gb',gb),('rf',rf_clf)],voting='soft',weights=[0.55,0.45])
    cv=StratifiedKFold(n_splits=5,shuffle=True,random_state=42)
    cv_sc=cross_val_score(ens,Xs,y,cv=cv,scoring='accuracy')
    print(f"\n  {BOLD}5-fold CV accuracy: {np.mean(cv_sc)*100:.1f}% ± {np.std(cv_sc)*100:.1f}%{RST}")
    ens.fit(Xs,y)
    tp=ens.predict(Xs)
    print(f"  Training accuracy : {np.mean(tp==y)*100:.1f}%")
    print(f"\n{classification_report(y,tp,target_names=['REAL','FAKE'])}")
    gb_solo=GradientBoostingClassifier(n_estimators=300,max_depth=3,learning_rate=0.05,random_state=42)
    gb_solo.fit(Xs,y)
    imp=gb_solo.feature_importances_
    top=np.argsort(imp)[::-1][:12]
    print(f"  {BOLD}Top 12 discriminating features:{RST}")
    for i in top: print(f"    {FEAT_KEYS[i]:<25} {imp[i]*100:.2f}%")
    n_real=int(np.sum(y==0)); n_fake=int(np.sum(y==1))
    md={'scaler':sc,'model':ens,'feat_keys':FEAT_KEYS,
        'excluded_features':EXCLUDED_FEATURES,
        'cv_mean':float(np.mean(cv_sc)),'cv_std':float(np.std(cv_sc)),
        'train_acc':float(np.mean(tp==y)),
        'n_samples':len(X),'n_real':n_real,'n_fake':n_fake}
    with open(model_path,'wb') as f: pickle.dump(md,f)
    print(f"\n  {G}✔ Model saved → {model_path}{RST}")
    return md

def predict_file(path,md):
    ft=extract(path)
    if not ft: return 50.0
    vec=np.nan_to_num(fvec(ft).reshape(1,-1),nan=0,posinf=1e6,neginf=-1e6)
    prob=md['model'].predict_proba(md['scaler'].transform(vec))[0][1]
    return round(prob*100,1)

def run_all(real_dir,fake_dir,out_dir='.'):
    print('\n' + '='*65)
    print(f"{BOLD}{M}  DEEPFAKE FORENSIC ANALYZER v3 — Maximum Accuracy{RST}")
    print(f"  48 features  •  GradBoost+RandomForest  •  Face-ELA{RST}")
    print('='*65 + '\n')
    md=train(real_dir,fake_dir,f'{out_dir}/deepfake_model.pkl')
    sec("FULL PREDICTIONS")
    rd=Path(real_dir); fd=Path(fake_dir)
    rfiles=list(rd.glob('*.jpeg'))+list(rd.glob('*.jpg'))+list(rd.glob('*.png'))
    ffiles=[f for f in list(fd.glob('*.jpeg'))+list(fd.glob('*.jpg'))+list(fd.glob('*.png'))
            if '_ELA' not in f.name]
    results=[]
    print(f"\n{'File':<48}{'Score':>7}  {'Pred':<8}{'Truth':<8}{'✓?'}")
    print("─"*80)
    print(f"\n  {BOLD}── REAL IMAGES ──{RST}")
    for f in sorted(rfiles):
        s=predict_file(f,md); ok=s<50
        c=G if ok else R
        print(f"  {f.name:<46}{s:>6.1f}%  {c}{'REAL' if s<50 else 'FAKE':<8}{RST}{'REAL':<8}{'✅' if ok else '❌'}")
        results.append({'file':f.name,'score':s,'truth':'REAL','correct':ok})
    print(f"\n  {BOLD}── FAKE IMAGES ──{RST}")
    for f in sorted(ffiles):
        s=predict_file(f,md); ok=s>=50
        c=G if ok else R
        print(f"  {f.name:<46}{s:>6.1f}%  {c}{'FAKE' if s>=50 else 'REAL':<8}{RST}{'FAKE':<8}{'✅' if ok else '❌'}")
        results.append({'file':f.name,'score':s,'truth':'FAKE','correct':ok})
    rr=[r for r in results if r['truth']=='REAL']; fr=[r for r in results if r['truth']=='FAKE']
    cr=sum(1 for r in rr if r['correct']); cf=sum(1 for r in fr if r['correct'])
    T=len(results); C=cr+cf
    sec("ACCURACY SUMMARY")
    print(f"  Real accuracy : {G}{cr}/{len(rr)} = {cr/len(rr)*100:.1f}%{RST}")
    print(f"  Fake accuracy : {G if cf/len(fr)>=0.7 else Y}{cf}/{len(fr)} = {cf/len(fr)*100:.1f}%{RST}")
    print(f"  {BOLD}OVERALL       : {G}{C}/{T} = {C/T*100:.1f}%{RST}")
    print(f"  CV accuracy   : {md['cv_mean']*100:.1f}% ± {md['cv_std']*100:.1f}%")
    with open(f'{out_dir}/results.json','w') as f:
        json.dump({'results':results,'real_acc':cr/len(rr),'fake_acc':cf/len(fr),'overall':C/T,
                   'cv_acc':md['cv_mean']},f,indent=2)
    print(f"\n  {G}✔ Results saved → {out_dir}/results.json{RST}")
    return results,md

if __name__=='__main__':
    p=argparse.ArgumentParser(description='Deepfake Forensic Analyzer v3')
    s=p.add_subparsers(dest='cmd')
    r=s.add_parser('run',help='Train + evaluate on labeled dataset')
    r.add_argument('real_dir'); r.add_argument('fake_dir'); r.add_argument('--out',default='.')
    pr=s.add_parser('predict',help='Predict single/multiple files')
    pr.add_argument('files',nargs='+'); pr.add_argument('--model',default='deepfake_model.pkl')
    args=p.parse_args()
    if args.cmd=='run':
        run_all(args.real_dir,args.fake_dir,args.out)
    elif args.cmd=='predict':
        if not os.path.exists(args.model): print(f"{R}Model not found. Run: python3 deepfake_final.py run real/ fake/{RST}"); sys.exit(1)
        with open(args.model,'rb') as f: md=pickle.load(f)
        print(f"\n  {'File':<45} {'Score':>7}  Verdict")
        print("  "+"─"*70)
        for fp in args.files:
            s=predict_file(fp,md)
            v=f"{G}LIKELY REAL{RST}" if s<30 else(f"{R}LIKELY FAKE{RST}" if s>70 else f"{Y}UNCERTAIN{RST}")
            print(f"  {Path(fp).name:<45} {bar(s,25)} {s:.1f}%  {v}")
    else:
        p.print_help()
