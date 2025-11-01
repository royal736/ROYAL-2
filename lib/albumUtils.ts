/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
// Helper function to load an image and return it as an HTMLImageElement
function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        // Setting crossOrigin is good practice for canvas operations, even with data URLs
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(new Error(`Failed to load image: ${src.substring(0, 50)}...`));
        img.src = src;
    });
}

/**
 * Creates a single "photo album" page image from a collection of location images.
 * @param imageData A record mapping location strings to their image data URLs.
 * @returns A promise that resolves to a data URL of the generated album page (JPEG format).
 */
export async function createAlbumPage(imageData: Record<string, string>): Promise<string> {
    const canvas = document.createElement('canvas');
    // High-resolution canvas for good quality (A4-like ratio)
    const canvasWidth = 2480;
    const canvasHeight = 3508;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Could not get 2D canvas context');
    }

    // 1. Draw the album page background
    ctx.fillStyle = '#111827'; // Dark charcoal background
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 2. Draw the title
    ctx.fillStyle = '#F9FAFB'; // A light color for text
    ctx.textAlign = 'center';

    ctx.font = `bold 120px 'Playfair Display', serif`;
    ctx.fillText('Global Threads', canvasWidth / 2, 180);

    ctx.font = `50px 'Inter', sans-serif`;
    ctx.fillStyle = '#9CA3AF'; // A softer gray for the subtitle
    ctx.fillText('Styled on Google AI Studio', canvasWidth / 2, 250);

    // 3. Load all the images concurrently
    const locations = Object.keys(imageData);
    const loadedImages = await Promise.all(
        Object.values(imageData).map(url => loadImage(url))
    );

    const imagesWithLocations = locations.map((location, index) => ({
        location,
        img: loadedImages[index],
    }));

    // 4. Define grid layout and draw each image card
    const grid = { cols: 2, rows: 3, padding: 120 };
    const contentTopMargin = 350; // Space for the header
    const contentHeight = canvasHeight - contentTopMargin;
    const cellWidth = (canvasWidth - grid.padding * (grid.cols + 1)) / grid.cols;
    const cellHeight = (contentHeight - grid.padding * (grid.rows + 1)) / grid.rows;

    // Card dimensions
    const cardAspectRatio = 4 / 3; // height is 4/3 of width (portrait 3:4)
    const cardPadding = 20;
    let cardWidth = cellWidth - cardPadding * 2;
    let cardHeight = cardWidth * cardAspectRatio;

    if (cardHeight > cellHeight - cardPadding * 2) {
        cardHeight = cellHeight - cardPadding * 2;
        cardWidth = cardHeight / cardAspectRatio;
    }

    imagesWithLocations.forEach(({ location, img }, index) => {
        const row = Math.floor(index / grid.cols);
        const col = index % grid.cols;

        const x = grid.padding * (col + 1) + cellWidth * col + (cellWidth - cardWidth) / 2;
        const y = contentTopMargin + grid.padding * (row + 1) + cellHeight * row + (cellHeight - cardHeight) / 2;
        
        ctx.save();
        ctx.translate(x, y);

        // Draw a soft shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 50;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 15;
        
        // Draw the dark card background
        ctx.fillStyle = '#1F2937'; // gray-800
        ctx.fillRect(0, 0, cardWidth, cardHeight);
        
        ctx.shadowColor = 'transparent';
        
        // Draw the image itself
        // The image should fill the card width and be clipped if its aspect ratio differs.
        const imgAspectRatio = img.naturalWidth / img.naturalHeight;
        let drawWidth, drawHeight, dx, dy;

        if (imgAspectRatio > cardWidth / cardHeight) { // Image is wider than card
            drawHeight = cardHeight;
            drawWidth = drawHeight * imgAspectRatio;
            dx = -(drawWidth - cardWidth) / 2; // Center horizontally
            dy = 0;
        } else { // Image is taller than or same ratio as card
            drawWidth = cardWidth;
            drawHeight = drawWidth / imgAspectRatio;
            dx = 0;
            dy = -(drawHeight - cardHeight) / 2; // Center vertically
        }
        
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, cardWidth, cardHeight);
        ctx.clip();
        ctx.drawImage(img, dx, dy, drawWidth, drawHeight);
        ctx.restore();

        // Draw the gradient overlay for text
        const gradient = ctx.createLinearGradient(0, cardHeight * 0.6, 0, cardHeight);
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(1, 'rgba(0,0,0,0.7)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, cardWidth, cardHeight);

        // Draw the location caption
        ctx.fillStyle = '#fff';
        ctx.font = `bold 70px 'Playfair Display', serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(location, 25, cardHeight - 25);
        
        ctx.restore();
    });

    // Convert canvas to a high-quality JPEG and return the data URL
    return canvas.toDataURL('image/jpeg', 0.95);
}