import { useState, useRef } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Trash2, Download, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function Files() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: files = [], isLoading, refetch } = trpc.files.list.useQuery();
  const uploadMutation = trpc.files.upload.useMutation();
  const deleteMutation = trpc.files.delete.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        
        await uploadMutation.mutateAsync({
          fileName: selectedFile.name,
          fileData: base64,
          mimeType: selectedFile.type,
          description: description || undefined,
        });

        toast.success('File uploaded successfully');
        setSelectedFile(null);
        setDescription('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        refetch();
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      toast.error('Failed to upload file');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (fileId: number) => {
    try {
      await deleteMutation.mutateAsync({ fileId });
      toast.success('File deleted successfully');
      refetch();
    } catch (error) {
      toast.error('Failed to delete file');
      console.error(error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-retro-dark">
      <div className="container max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-retro-green text-4xl mb-8 font-mono">FILE STORAGE</h1>

        {/* Upload Section */}
        <Card className="mb-8 bg-retro-dark border-2 border-retro-green">
          <CardHeader>
            <CardTitle className="text-retro-green">Upload New File</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-retro-green p-6 rounded text-center">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                className="hidden"
                id="file-input"
              />
              <label htmlFor="file-input" className="cursor-pointer">
                <div className="text-retro-green-light mb-2">
                  <Upload className="w-8 h-8 mx-auto mb-2" />
                </div>
                <p className="text-retro-green-light font-mono">
                  {selectedFile ? selectedFile.name : 'Click to select a file or drag and drop'}
                </p>
              </label>
            </div>

            <Textarea
              placeholder="File description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-retro-dark border-2 border-retro-green text-retro-green placeholder-retro-green-light"
            />

            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="w-full bg-retro-green text-retro-dark hover:bg-retro-green-light"
            >
              {isUploading ? 'Uploading...' : 'Upload File'}
            </Button>
          </CardContent>
        </Card>

        {/* Files List */}
        <Card className="bg-retro-dark border-2 border-retro-green">
          <CardHeader>
            <CardTitle className="text-retro-green">Your Files</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-retro-green-light">Loading files...</p>
            ) : files.length === 0 ? (
              <p className="text-retro-green-light">No files uploaded yet</p>
            ) : (
              <div className="space-y-3">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-4 border-2 border-retro-green rounded bg-retro-dark/50 hover:bg-retro-dark/80 transition"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText className="w-5 h-5 text-retro-green flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-retro-green font-mono truncate">{file.fileName}</p>
                        <div className="text-retro-green-light text-xs font-mono space-x-2">
                          <span>{formatFileSize(file.fileSize || 0)}</span>
                          <span>•</span>
                          <span>{formatDate(file.createdAt)}</span>
                        </div>
                        {file.description && (
                          <p className="text-retro-green-light text-xs mt-1">{file.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <a
                        href={file.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-retro-green hover:text-retro-green-light transition"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => handleDelete(file.id)}
                        className="p-2 text-retro-green hover:text-red-400 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
