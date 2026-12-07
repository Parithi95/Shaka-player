import { useEffect, useRef, useState } from "react";
import shaka from "shaka-player";

const MANIFEST_URI =
  "https://storage.googleapis.com/shaka-demo-assets/angel-one/dash.mpd";

function App() {
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  const [status, setStatus] = useState("Initializing...");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;
    let player = null;

    async function initializePlayer() {
      try {
        shaka.polyfill.installAll();

        if (!shaka.Player.isBrowserSupported()) {
          if (isActive) {
            setStatus("Browser is not supported");
          }
          return;
        }

        player = new shaka.Player();
        playerRef.current = player;

        player.addEventListener("error", (event) => {
          console.error("Shaka error:", event.detail);

          if (isActive) {
            setStatus(`Playback error: ${event.detail.code}`);
          }
        });

        await player.attach(videoRef.current);

        if (!isActive) return;

        await player.load(MANIFEST_URI);

        if (!isActive) return;

        setIsReady(true);
        setStatus("Video loaded successfully");
      } catch (error) {
        console.error("Initialization error:", error);

        if (isActive) {
          setStatus(`Initialization failed: ${error.code ?? error.message}`);
        }
      }
    }

    initializePlayer();

    return () => {
      isActive = false;
      playerRef.current = null;

      if (player) {
        void player.destroy();
      }
    };
  }, []);

  async function unloadVideo() {
    const player = playerRef.current;

    if (!player) return;

    try {
      setStatus("Unloading video...");
      await player.unload();
      setIsReady(false);
      setStatus("Video unloaded");
    } catch (error) {
      console.error("Unload error:", error);
      setStatus("Failed to unload video");
    }
  }

  async function reloadVideo() {
    const player = playerRef.current;

    if (!player) return;

    try {
      setStatus("Loading video...");
      await player.load(MANIFEST_URI);
      setIsReady(true);
      setStatus("Video loaded successfully");
    } catch (error) {
      console.error("Reload error:", error);
      setStatus(`Reload failed: ${error.code ?? error.message}`);
    }
  }

  return (
    <div>
      <h1>Shaka Player Lifecycle</h1>

      <video ref={videoRef} controls width="800" />

      <div>
        <button onClick={unloadVideo} disabled={!isReady}>
          Unload Video
        </button>

        <button onClick={reloadVideo} disabled={isReady}>
          Reload Video
        </button>
      </div>

      <p>Status: {status}</p>
    </div>
  );
}

export default App;
