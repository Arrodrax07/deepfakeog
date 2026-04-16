import pickle
with open('C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl', 'rb') as f:
    md = pickle.load(f)

ens = md['model']
print('Estimators:', ens.estimators_)
gb = ens.estimators_[0]
rf = ens.estimators_[1]
print('GB n_estimators:', gb.n_estimators)
print('RF n_estimators:', rf.n_estimators)

# Enable warm start
rf.warm_start = True
rf.n_estimators += 10
# gb.warm_start = True
# gb.n_estimators += 10
print('Done. We can safely finetune without forgetting.')
