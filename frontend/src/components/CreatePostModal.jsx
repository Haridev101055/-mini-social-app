import { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField } from '@mui/material';
import Close from '@mui/icons-material/Close';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/axios';

export default function CreatePostModal({ open, onClose, onCreated }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);

  // Local preview URL; revoked when the file changes to free memory.
  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const chosen = e.target.files[0];
    e.target.value = '';
    if (!chosen) return;
    if (chosen.size > 5 * 1024 * 1024) return toast.error('Image must be under 5 MB');
    setFile(chosen);
  };

  const submit = async () => {
    setBusy(true);
    // Image upload: multipart to our API, which streams the file to Cloudinary and stores the URL.
    const form = new FormData();
    form.append('text', text.trim());
    if (file) form.append('image', file);
    try {
      await api.post('/posts', form);
      setText('');
      setFile(null);
      toast.success('Posted');
      onCreated();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Create post</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus fullWidth multiline minRows={4} margin="dense" placeholder="What’s on your mind?"
          value={text} onChange={(e) => setText(e.target.value)}
          inputProps={{ maxLength: 500, 'aria-label': 'Post text' }} helperText={`${text.length}/500`}
        />
        {preview && (
          <Box position="relative" mt={1}>
            <Box component="img" src={preview} alt="Selected preview" sx={{ width: '100%', borderRadius: 1 }} />
            <IconButton aria-label="Remove image" onClick={() => setFile(null)} disabled={busy}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}>
              <Close />
            </IconButton>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Button component="label" startIcon={<ImageOutlined />} disabled={busy}>
          Add image
          <input hidden type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={pick} />
        </Button>
        <Box>
          <Button onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="contained" onClick={submit} disabled={busy || (!text.trim() && !file)}
            startIcon={busy && <CircularProgress size={16} color="inherit" />}>
            Post
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
