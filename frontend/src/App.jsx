import { useState } from 'react'; // React is auto-imported in Vite usually, but explicit is fine
import axios from 'axios';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [sketchUrl, setSketchUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  // 1. Handle file selection
  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setSketchUrl(null); 
  };

  // 2. Send file to Python Backend
  const handleConvert = async () => {
    if (!selectedFile) return alert("Please select a file first!");
    
    const formData = new FormData();
    formData.append("file", selectedFile);

    setLoading(true);
    try {
      // Ensure your backend is running on port 8000
      const response = await axios.post("http://localhost:8000/sketch", formData, {
        responseType: 'blob', 
      });

      const imageUrl = URL.createObjectURL(response.data);
      setSketchUrl(imageUrl);
    } catch (error) {
      console.error("Error converting image:", error);
      alert("Something went wrong! Is the backend running?");
    }
    setLoading(false);
  };

  return (
    <div className="App">
      <div className="container">
        <h1>📸 Image to Sketch Converter</h1>
        
        <div className="upload-box">
          <input type="file" onChange={handleFileChange} accept="image/*" />
        </div>

        <button 
          className="action-btn" 
          onClick={handleConvert} 
          disabled={loading || !selectedFile}
        >
          {loading ? "Converting..." : "Convert to Sketch"}
        </button>

        {sketchUrl && (
          <div>
            <h3>Here is your Sketch:</h3>
            <img src={sketchUrl} alt="Sketch Result" className="result-image" />
            <br />
            <a href={sketchUrl} download="my-sketch.png">
              <button className="action-btn" style={{backgroundColor: '#28a745'}}>
                Download Sketch
              </button>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;