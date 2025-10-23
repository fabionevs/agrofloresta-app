// src/utils/files.ts
import { Filesystem, Directory } from '@capacitor/filesystem';

export async function saveFileLocally(file: File): Promise<{ path: string, format: string }> {
  const fileName = new Date().getTime() + '_' + file.name;
  const base64 = await toBase64(file);

  await Filesystem.writeFile({
    path: fileName,
    data: base64,
    directory: Directory.Data
  });

  return {
    path: fileName,
    format: file.name.split('.').pop() ?? 'jpg'
  };
}

export function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // remove 'data:image/jpeg;base64,'
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function getFileBase64(path: string): Promise<string> {
  const file = await Filesystem.readFile({
    path,
    directory: Directory.Data
  });

  return `data:image/jpeg;base64,${file.data}`;
}

export async function getFileUrl(filename: string): Promise<string> {
  const { uri } = await Filesystem.getUri({
    path: filename,
    directory: Directory.Data
  });
  return uri;
}