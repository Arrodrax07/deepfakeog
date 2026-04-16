@echo off
echo ============================================
echo   DeepScan Project Cleanup Utility
echo ============================================
echo.
echo Creating archive structure...
if not exist "_project_archive\root" mkdir "_project_archive\root"
if not exist "_project_archive\backend" mkdir "_project_archive\backend"
if not exist "_project_archive\frontend" mkdir "_project_archive\frontend"

echo.
echo Archiving Root files...
move "COMPLETION_REPORT.txt" "_project_archive\root\"
move "FILES_CREATED.txt" "_project_archive\root\"
move "FORENSIC_ANALYSIS.txt" "_project_archive\root\"
move "QUICK_SUMMARY.txt" "_project_archive\root\"
move "RETRAIN_REPORT.md" "_project_archive\root\"
move "VERIFICATION_GUIDE.py" "_project_archive\root\"
move "analyze_user_images.py" "_project_archive\root\"
move "augment_and_retrain.py" "_project_archive\root\"
move "generate_ai_training_images.py" "_project_archive\root\"
move "retrain_and_test.py" "_project_archive\root\"
move "retrain_output.log" "_project_archive\root\"
move "test_report.json" "_project_archive\root\"
move "tmp_deepfake_frontend.txt" "_project_archive\root\"
move "tmp_log_6ee.txt" "_project_archive\root\"
move "tmp_log_list.txt" "_project_archive\root\"

echo.
echo Archiving Backend files...
cd backend
move "batch_after_fix_out.txt" "..\_project_archive\backend\"
move "batch_after_out.txt" "..\_project_archive\backend\"
move "batch_score_out.txt" "..\_project_archive\backend\"
move "batch_score_test.py" "..\_project_archive\backend\"
move "clip_train_out.txt" "..\_project_archive\backend\"
move "failed_diverse.txt" "..\_project_archive\backend\"
move "failed_fakes.txt" "..\_project_archive\backend\"
move "failed_reals.txt" "..\_project_archive\backend\"
move "finetune.py" "..\_project_archive\backend\"
move "finetune_div_out.txt" "..\_project_archive\backend\"
move "finetune_diverse.py" "..\_project_archive\backend\"
move "finetune_fakes.py" "..\_project_archive\backend\"
move "finetune_folder.py" "..\_project_archive\backend\"
move "finetune_out.txt" "..\_project_archive\backend\"
move "output.log" "..\_project_archive\backend\"
move "output_fake_eval.log" "..\_project_archive\backend\"
move "output_finetune.log" "..\_project_archive\backend\"
move "retrain.py" "..\_project_archive\backend\"
move "spatial_finetune_out.txt" "..\_project_archive\backend\"
move "temp_output.txt" "..\_project_archive\backend\"
move "test_diverse.py" "..\_project_archive\backend\"
move "test_fake_folder.py" "..\_project_archive\backend\"
move "test_fin_diverse.py" "..\_project_archive\backend\"
move "test_fin_out.txt" "..\_project_archive\backend\"
move "test_gen_out.txt" "..\_project_archive\backend\"
move "test_generated.py" "..\_project_archive\backend\"
move "test_images.py" "..\_project_archive\backend\"
move "test_increment.py" "..\_project_archive\backend\"
move "test_output_after.log" "..\_project_archive\backend\"
move "test_real_1.jpg" "..\_project_archive\backend\"
move "test_real_folder.py" "..\_project_archive\backend\"
move "test_retrained_model.py" "..\_project_archive\backend\"

echo Archiving Backend directories...
if exist "test_diverse" move "test_diverse" "..\_project_archive\backend\"
if exist "test_images" move "test_images" "..\_project_archive\backend\"
if exist "finetune_fake" move "finetune_fake" "..\_project_archive\backend\"
if exist "finetune_real" move "finetune_real" "..\_project_archive\backend\"
if exist "{detectors,utils,models,training,data" move "{detectors,utils,models,training,data" "..\_project_archive\backend\"
cd ..

echo.
echo Archiving Frontend files...
move "frontend\ANIMATION_ENHANCEMENTS.md" "_project_archive\frontend\"
move "frontend\app\page.backup.tsx" "_project_archive\frontend\"

echo.
echo Cleanup complete! All extra files are in _project_archive.
pause
