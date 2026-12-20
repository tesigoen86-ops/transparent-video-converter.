const express = require('express');
const multer = require('multer');
const ffmpeg = require('ffmpeg-static');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 10000;
const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ['video/mp4', 'application/octet-stream'].includes(file.mimetype) ||
      path.extname(file.originalname).toLowerCase() === '.mp4';
    cb(ok ? null : new Error('Sube un archivo MP4.'), ok);
  }
});

app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'transparent-video-converter' }));

app.post('/convert', upload.single('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Selecciona un vídeo MP4.' });

  // Fondo predeterminado: gris oscuro (#333333), como el exterior del panel
  // negro del vídeo de ejemplo. El usuario puede ajustar el color desde la web.
  const color = String(req.body.color || '333333').replace('#', '');
  const similarity = Math.min(0.45, Math.max(0.01, Number(req.body.similarity || 0.12)));
  if (!/^[0-9a-fA-F]{6}$/.test(color)) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: 'Color no válido.' });
  }

  const input = req.file.path;
  const output = path.join(os.tmpdir(), `transparent-${Date.now()}.webm`);
  const args = [
    '-y', '-i', input,
    '-vf', `format=rgba,colorkey=0x${color}:${similarity}:0.08`,
    '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
    '-b:v', '0', '-crf', '32', '-deadline', 'good',
    output
  ];
  const proc = spawn(ffmpeg, args);
  let err = '';
  proc.stderr.on('data', d => { err += d.toString(); });
  proc.on('error', e => {
    fs.unlink(input, () => {});
    res.status(500).json({ error: 'No se pudo iniciar FFmpeg: ' + e.message });
  });
  proc.on('close', code => {
    fs.unlink(input, () => {});
    if (code !== 0) {
      fs.unlink(output, () => {});
      if (!res.headersSent) res.status(500).json({ error: 'Falló la conversión. Prueba con otro vídeo MP4.' });
      return;
    }
    res.download(output, 'video-transparente.webm', () => fs.unlink(output, () => {}));
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE')
    return res.status(413).json({ error: 'El vídeo supera el límite de 200 MB.' });
  res.status(400).json({ error: err.message || 'No se pudo procesar el archivo.' });
});

app.listen(PORT, () => console.log(`Servidor listo en puerto ${PORT}`));
