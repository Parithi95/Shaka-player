import { useEffect, useRef, useState } from "react";
import shaka from "shaka-player";

const MANIFEST_URI =
  "https://storage.googleapis.com/shaka-demo-assets/angel-one/dash.mpd";

function App() {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("Initializing...");

  useEffect(() => {
    let player;

    async function initializePlayer() {
      try {
        shaka.polyfill.installAll();

        if (!shaka.Player.isBrowserSupported()) {
          setStatus("Browser is not supported");
          return;
        }

        const video = videoRef.current;

        player = new shaka.Player();

        player.addEventListener("error", (event) => {
          console.error("Shaka error:", event.detail);
          setStatus("Playback error");
        });

        await player.attach(video);

        await player.load(MANIFEST_URI);

        setStatus("Video loaded successfully");
      } catch (error) {
        console.error("Player initialization failed:", error);
        setStatus("Failed to initialize player");
      }
    }

    initializePlayer();

    return () => {
      if (player) {
        void player.destroy();
      }
    };
  }, []);

  return (
    <div>
      <h1>My Shaka Player</h1>

      <video ref={videoRef} controls width="800" autoPlay />

      <p>Status: {status}</p>
    </div>
  );
}

export default App;
