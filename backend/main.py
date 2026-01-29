from fastapi import FastAPI, File, UploadFile, Response
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import io

app = FastAPI()

# 1. Enable CORS so your React frontend can talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/sketch")
async def create_sketch(file: UploadFile = File(...)):
    # 2. Read the image file into memory
    contents = await file.read()
    
    # 3. Convert bytes to a numpy array for OpenCV
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # 4. Image Processing Logic (The Sketch Effect)
    # Step A: Convert to Grey
    gray_image = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Step B: Invert
    inverted_image = 255 - gray_image
    
    # Step C: Blur
    blurred = cv2.GaussianBlur(inverted_image, (21, 21), 0)
    
    # Step D: Invert Blur
    inverted_blurred = 255 - blurred
    
    # Step E: Sketch (Color Dodge)
    sketch = cv2.divide(gray_image, inverted_blurred, scale=256.0)

    # 5. Encode the result back to PNG format
    _, encoded_img = cv2.imencode('.png', sketch)
    
    # 6. Return the image bytes directly
    return Response(content=encoded_img.tobytes(), media_type="image/png")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)