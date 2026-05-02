# 🎬 Picture to Video Converter

A modern, interactive web application that transforms your images into stunning videos with professional motion effects **and talking head avatars**.

## Features

✨ **Image Upload**
- Drag and drop multiple images
- Click to browse and select images
- Reorder images with up/down buttons
- Remove unwanted images

🎤 **Talking Head Avatar** (NEW!)
- Make anyone in your photos "talk"
- Type what you want them to say
- Real-time preview with animation
- Multiple voice choices
- Adjust voice speed and pitch
- Shows which images have talking heads with a 🎤 badge

🎥 **Video Effects**
- **Zoom In**: Gradually zoom into the image
- **Zoom Out**: Gradually zoom out from the image
- **Pan Left**: Smooth left panning motion
- **Pan Right**: Smooth right panning motion
- **Fade**: Gentle fade effect
- **Slide Left**: Slide transition effect
- **None**: Static image display
- **Automatic with Talking Heads**: When an image has a talking head, it uses the talking animation

⚙️ **Customization**
- Adjust image duration (0.5 - 5 seconds)
- Select video FPS (24, 30, or 60 fps)
- Choose resolution (720p, 1080p, 1440p)
- Real-time preview with play/stop controls
- Voice selection and audio parameters

📥 **Download**
- Export as WebM video format
- High-quality output
- Optimized bitrate for quality and file size

## How to Use

1. **Upload Images**
   - Click the upload area or drag and drop images
   - Images can be JPG, PNG, GIF, or WebP format

2. **Add Talking Heads (Optional)**
   - Click on any image in the list to add a talking head
   - A canvas preview appears showing the selected image
   - In the "What should the person say?" text area, type what you want them to say
   - Choose a voice from the dropdown
   - Adjust speed (0.5x - 2x) and pitch (0.5x - 2x)
   - Click "🔊 Preview Speech" to hear and see the talking animation
   - The image will show a 🎤 badge when it has talking head data

3. **Organize Images**
   - Use the arrow buttons to reorder images
   - Click the X button to remove an image
   - Click again on an image to edit its talking head setting

4. **Configure Video Settings**
   - Set how long each image appears (duration)
   - Choose a motion effect (will be overridden if image has talking head)
   - Select video quality and frame rate

5. **Preview**
   - Click "▶ Play Preview" to see how your video will look
   - Click "⏹ Stop" to stop the preview

6. **Create Video**
   - Click "Create Video" to generate the final video
   - Monitor the progress bar
   - Once complete, you can preview the result

7. **Download**
   - Click "⬇ Download Video" to save to your device
   - The video will be saved as a WebM file

## Technical Details

### Technologies Used
- **Canvas API**: Image rendering and effects
- **MediaRecorder API**: Real-time video encoding
- **Web Speech API**: Browser text-to-speech for voice generation
- **HTML5 File API**: Image upload and processing
- **Modern CSS3**: Responsive design and animations

### Talking Head Feature
- Uses Browser's native Web Speech API (no server required)
- Animates mouth movement synchronized with speech
- Supports multiple voices and accents
- Customizable speech rate and pitch
- Real-time preview before adding to video

### Browser Compatibility
- Chrome/Chromium 49+
- Firefox 25+
- Safari 14.1+
- Edge 79+

### Video Specifications
- Format: WebM (VP8 codec, Opus audio)
- Bitrate: 2.5 Mbps (adjustable)
- Resolution: Up to 1440p
- Frame Rates: 24, 30, or 60 FPS

## Performance Considerations

- Video processing happens in the browser (no server required)
- Large images may require more processing time
- Video creation speed depends on:
  - Number of images
  - Duration per image
  - Selected resolution and FPS
  - Your computer's processing power

## Tips for Best Results

✅ **Image Selection**
- Use high-quality images (2000x2000px or larger)
- Consistent aspect ratios for better visual flow
- 16:9 ratio works best for widescreen format
- For talking heads, use clear face shots or people in the image

✅ **Talking Head Tips**
- Keep text concise (50-200 characters works best)
- Use shorter sentences for natural speech
- Preview before finalizing to check lip-sync alignment
- Adjust speed for better naturalness (0.8x-1.2x usually works best)
- Different voices work differently - try a few to find the best one
- Mix talking heads with motion effect images for variety

✅ **Effect Selection**
- Zoom effects work well for close-up images
- Pan effects are great for landscape photos
- Fade effect is subtle and professional
- When using talking heads, motion effects don't apply (talking animation takes priority)

✅ **Duration Settings**
- 1-2 seconds per image for quick transitions
- 2-3 seconds for detailed images
- 3-5 seconds for storytelling
- Talking heads automatically sync with speech length

✅ **Quality Settings**
- 30 FPS is standard for smooth video
- 60 FPS gives ultra-smooth motion effects
- 1080p is ideal for most displays
- 720p for faster processing

## File Size Estimates

| Images | Duration | Resolution | Approx Size |
|--------|----------|------------|------------|
| 5      | 2s each  | 720p       | 2-3 MB     |
| 10     | 2s each  | 1080p      | 8-10 MB    |
| 15     | 3s each  | 1440p      | 20-25 MB   |

## Troubleshooting

**Video won't create**
- Try fewer images or lower resolution
- Clear browser cache and restart
- Check that images are in supported formats

**Preview looks choppy**
- Close other browser tabs to free up resources
- Lower the FPS setting during processing
- Try with fewer images first

**Downloaded file won't play**
- Use VLC Media Player (supports WebM)
- Convert using FFmpeg: `ffmpeg -i input.webm -c:v libx264 output.mp4`
- Update your video player

## Future Enhancements

- 🎵 Automatic audio mixing (talking head audio in final video)
- 👁️ More realistic facial animation (eye blink sync, head movement)
- 🎨 Advanced filters and color effects
- 📝 Text overlay capabilities
- 🎬 Transition effects between images
- 📊 Batch processing
- ☁️ Cloud storage integration
- 🎙️ Custom audio upload with lip-sync
- 🧠 AI-powered realistic talking heads (via external API)

## Current Limitations

**Talking Head Feature:**
- No audio is currently included in the exported video (visual animation only)
- Lip-sync is an approximation using mouth movement animation
- Browser-based text-to-speech quality varies by browser and OS
- For production use, consider combining with external TTS services

**Future improvement:** Audio mixing with MediaRecorder is complex in browsers due to security/codec limitations. Consider using FFmpeg.js or server-side processing for full audio/video sync.

## License

This project is open source and available for personal and commercial use.

## Support

For issues, questions, or suggestions, please submit feedback through the application or create an issue in the repository.

---

**Made with ❤️ for content creators and storytellers**
