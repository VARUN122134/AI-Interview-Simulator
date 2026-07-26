import os
import zipfile

def zip_project(folder_path, zip_path):
    print(f"Creating {zip_path}...")
    ignore_dirs = {'.git', 'node_modules', 'venv', 'venv312', '.next', '__pycache__', '.venv', 'env'}
    
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(folder_path):
            # Exclude unwanted directories
            dirs[:] = [d for d in dirs if d not in ignore_dirs]
            
            for file in files:
                if file.endswith('.zip') or file == 'zip_project.py':
                    continue
                    
                file_path = os.path.join(root, file)
                rel_path = os.path.relpath(file_path, folder_path)
                zipf.write(file_path, rel_path)
                
    print("Done!")

if __name__ == '__main__':
    project_dir = r"e:\ai job interview sim"
    zip_file = r"e:\ai job interview sim\ai_job_interview_sim.zip"
    zip_project(project_dir, zip_file)
