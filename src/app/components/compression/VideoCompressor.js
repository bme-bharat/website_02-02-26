'use client';

const compressVideo = async (file) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      const maxWidth = 1280;
      const maxHeight = 720;
      const scale = Math.min(
        maxWidth / video.videoWidth,
        maxHeight / video.videoHeight,
        1
      );

      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(video.videoWidth * scale);
      canvas.height = Math.floor(video.videoHeight * scale);
      const ctx = canvas.getContext('2d');

      const canvasStream = canvas.captureStream(30);

      // 🔊 Extract audio track from video
      const audioContext = new AudioContext();
      const sourceNode = audioContext.createMediaElementSource(video);
      const destination = audioContext.createMediaStreamDestination();
      sourceNode.connect(destination);
      sourceNode.connect(audioContext.destination); // For preview if needed

      const audioTracks = destination.stream.getAudioTracks();
      const videoTracks = canvasStream.getVideoTracks();

      // 🧩 Combine video and audio tracks
      const combinedStream = new MediaStream([...videoTracks, ...audioTracks]);

      const options = {
        mimeType: 'video/webm; codecs=vp9,opus', // webm supports audio+video reliably
        videoBitsPerSecond: 1500000
      };

      const mediaRecorder = new MediaRecorder(combinedStream, options);
      const chunks = [];
      let frameCount = 0;
      const targetFrames = Math.min(Math.floor(video.duration * 30), 600);

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const compressedFile = new File(
          [blob],
          file.name.replace(/\.[^/.]+$/, '.webm'),
          { type: 'video/webm' }
        );
        resolve(compressedFile);
        URL.revokeObjectURL(video.src);
      };

      mediaRecorder.start(100);

      const processFrame = () => {
        if (frameCount >= targetFrames) {
          mediaRecorder.stop();
          return;
        }
        video.currentTime = frameCount / 30;
        frameCount++;
      };

      video.onseeked = () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setTimeout(processFrame, 0);
      };

      processFrame();
    };

    video.onerror = (err) => {
      console.error('Video error:', err);
      reject(new Error('Video processing failed'));
      URL.revokeObjectURL(video.src);
    };
  });
};

export default compressVideo;
