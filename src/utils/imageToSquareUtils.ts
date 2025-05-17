export async function padImageToSquare(
  imageUrl: string,
  backgroundColor = "#fff",
  puzzleName?: string,
  backgroundImgSrc?: string // path to your background image in src
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "Anonymous";

    // Helper to proceed after both images are loaded
    const drawCanvas = (bgImg?: HTMLImageElement) => {
      img.onload = () => {
        const size = Math.max(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject("No canvas context");

        // Fill with background color first
        // ctx.fillStyle = backgroundColor;
        // ctx.fillRect(0, 0, size, size);

        // Draw background image if provided
        if (bgImg) {
          ctx.drawImage(bgImg, 0, 0, size, size);
        }

        // // Draw puzzle name if provided
        // if (puzzleName) {
        //   ctx.font = `${Math.floor(size / 15)}px Arial`;
        //   ctx.fillStyle = "#888";
        //   ctx.textAlign = "center";
        //   ctx.textBaseline = "top";
        //   ctx.fillText(puzzleName, size / 2, 10);
        // }

        // Draw main puzzle image centered
        const x = (size - img.width) / 2;
        const y = (size - img.height) / 2;
        ctx.drawImage(img, x, y, img.width, img.height);

        resolve(canvas.toDataURL());
      };
      img.onerror = reject;
      img.src = imageUrl;
    };

    // If background image is provided, load it first
    if (backgroundImgSrc) {
      const bgImg = new window.Image();
      bgImg.crossOrigin = "Anonymous";
      bgImg.onload = () => drawCanvas(bgImg);
      bgImg.onerror = reject;
      bgImg.src = backgroundImgSrc;
    } else {
      drawCanvas();
    }
  });
}