import os
import zipfile
import hashlib

def create_update_package():
    version = "1.0.4"
    # 使用签名后的文件夹
    source_dir = r"D:\Generation Tool\release_unpacked_signing\win-unpacked"
    base_output_dir = r"D:\Generation Tool\release_final"
    zip_filename = os.path.join(base_output_dir, f"update_{version}.zip")

    print(f"Zipping signed files from {source_dir} to {zip_filename}...")

    if not os.path.exists(source_dir):
        print(f"Error: Source directory {source_dir} does not exist.")
        return

    if not os.path.exists(base_output_dir):
        os.makedirs(base_output_dir)

    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_dir):
            for file in files:
                # 按照之前的逻辑，更新包不包含 updater.exe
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

    # 计算哈希
    sha256_hash = hashlib.sha256()
    with open(zip_filename, "rb") as f:
        for byte_block in iter(lambda: f.read(4096), b""):
            sha256_hash.update(byte_block)
    
    file_hash = sha256_hash.hexdigest()
    file_size = os.path.getsize(zip_filename)
    
    print("-" * 30)
    print(f"Version: {version} (Signed)")
    print(f"File Size: {file_size}")
    print(f"Hash: {file_hash}")
    print("-" * 30)
    
    # 写入交付信息到文件
    info_file = os.path.join(base_output_dir, f"update_{version}_info.txt")
    with open(info_file, "w") as f:
        f.write(f"Version: {version}\n")
        f.write(f"File Size: {file_size}\n")
        f.write(f"Hash: {file_hash}\n")
    
    return file_hash

if __name__ == "__main__":
    create_update_package()
