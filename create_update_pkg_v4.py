import os
import zipfile
import hashlib

def create_update_package():
    version = "1.0.3"
    base_dir = r"D:\Generation Tool\release_build_v4"
    source_dir = os.path.join(base_dir, "win-unpacked")
    zip_filename = os.path.join(base_dir, f"update_{version}.zip")

    print(f"Zipping {source_dir} to {zip_filename}...")

    if not os.path.exists(source_dir):
        print(f"Error: Source directory {source_dir} does not exist.")
        return

    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_dir):
            for file in files:
                if file.lower() == "updater.exe":
                    print("Skipping updater.exe")
                    continue
                
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, source_dir)
                try:
                    zipf.write(file_path, arcname)
                except Exception as e:
                    print(f"Error zipping {file_path}: {e}")

    print(f"Created {zip_filename}")

    # Calculate Hash
    sha256_hash = hashlib.sha256()
    with open(zip_filename, "rb") as f:
        for byte_block in iter(lambda: f.read(4096), b""):
            sha256_hash.update(byte_block)
    
    file_hash = sha256_hash.hexdigest()
    file_size = os.path.getsize(zip_filename)
    
    print(f"File Size: {file_size}")
    print(f"Hash: {file_hash}")
    return file_hash

if __name__ == "__main__":
    create_update_package()
