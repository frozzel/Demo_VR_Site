import React, { Suspense, useEffect, useRef, useState, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, useTexture, Loader, Environment, useFBX, useAnimations, OrthographicCamera } from '@react-three/drei';
import { MeshStandardMaterial } from 'three/src/materials/MeshStandardMaterial';
import { OrbitControls } from '@react-three/drei';



import { LinearEncoding, sRGBEncoding } from 'three/src/constants';
import { LineBasicMaterial, MeshPhysicalMaterial, Vector2 } from 'three';
import ReactAudioPlayer from 'react-audio-player';

import createAnimation from './converter';
import ControlDock from './components/ControlDock';
import blinkData from './blendDataBlink.json';

import * as THREE from 'three';
import axios from 'axios';
const _ = require('lodash');

// === WHISPER SPEECH TO TEXT Fallback ===
async function recordAndSendToWhisper(api = host) {
  try {
    // Ask for mic permission
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];

    recorder.ondataavailable = (e) => chunks.push(e.data);

    return new Promise((resolve, reject) => {
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const formData = new FormData();
        formData.append("audio", blob, "speech.webm");

        try {
          const res = await fetch(`${api}/speech-to-text`, {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          resolve(data.text);     // Whisper’s transcript
        } catch (err) {
          reject(err);
        }
      };

      recorder.start();

      // Optional: stop after 5 seconds or add your own UI trigger
      setTimeout(() => recorder.stop(), 5000);
    });
  } catch (err) {
    console.error("Recording failed:", err);
    return null;
  }
}

const host = process.env.REACT_APP_ROUTER_API;
const host2 = process.env.REACT_APP_ROUTER_BASE;

function Avatar({ avatar_url, speak, setSpeak, text, setAudioSource, playing, intro, message, setIntro, api = host, base = host2, storageKey = 'conversationsId', onReply, shirtTexture = '/images/tshirt_diffuseCyrusWt.png', shirtNormal = '/images/tshirt_normal.webp', shirtRoughness = '/images/tshirt_roughness.webp' }) {

  let gltf = useGLTF(avatar_url);
  let morphTargetDictionaryBody = null;
  let morphTargetDictionaryLowerTeeth = null;

  const [ 
    bodyTexture, 
    eyesTexture, 
    teethTexture, 
    bodySpecularTexture, 
    bodyRoughnessTexture, 
    bodyNormalTexture,
    teethNormalTexture,
    // teethSpecularTexture,
    hairTexture,
    tshirtDiffuseTexture,
    tshirtNormalTexture,
    tshirtRoughnessTexture,
    hairAlphaTexture,
    hairNormalTexture,
    hairRoughnessTexture,
    ] = useTexture([
    "/images/body.webp",
    "/images/eyes.webp",
    "/images/teeth_diffuse.webp",
    "/images/body_specular.webp",
    "/images/body_roughness.webp",
    "/images/body_normal.webp",
    "/images/teeth_normal.webp",
    // "/images/teeth_specular.webp",
    "/images/h_color.webp",
    shirtTexture,
    shirtNormal,
    shirtRoughness,
    "/images/h_alpha.webp",
    "/images/h_normal.webp",
    "/images/h_roughness.webp",
  ]);

  _.each([
    bodyTexture, 
    eyesTexture, 
    teethTexture, 
    teethNormalTexture, 
    bodySpecularTexture, 
    bodyRoughnessTexture, 
    bodyNormalTexture, 
    tshirtDiffuseTexture, 
    tshirtNormalTexture, 
    tshirtRoughnessTexture,
    hairAlphaTexture,
    hairNormalTexture,
    hairRoughnessTexture
  ], t => {
    t.encoding = sRGBEncoding;
    t.flipY = false;
  });

  bodyNormalTexture.encoding = LinearEncoding;
  tshirtNormalTexture.encoding = LinearEncoding;
  teethNormalTexture.encoding = LinearEncoding;
  hairNormalTexture.encoding = LinearEncoding;

  
  gltf.scene.traverse(node => {


    if(node.type === 'Mesh' || node.type === 'LineSegments' || node.type === 'SkinnedMesh') {

      node.castShadow = true;
      node.receiveShadow = true;
      node.frustumCulled = false;

    
      if (node.name.includes("Body")) {

        node.castShadow = true;
        node.receiveShadow = true;

        node.material = new MeshPhysicalMaterial();
        node.material.map = bodyTexture;
        // node.material.shininess = 60;
        node.material.roughness = 1.7;

        // node.material.specularMap = bodySpecularTexture;
        node.material.roughnessMap = bodyRoughnessTexture;
        node.material.normalMap = bodyNormalTexture;
        node.material.normalScale = new Vector2(0.6, 0.6);

        morphTargetDictionaryBody = node.morphTargetDictionary;

        node.material.envMapIntensity = 0.8;
        // node.material.visible = false;

      }

      if (node.name.includes("Eyes")) {
        node.material = new MeshStandardMaterial();
        node.material.map = eyesTexture;
        // node.material.shininess = 100;
        node.material.roughness = 0.1;
        node.material.envMapIntensity = 0.5;


      }

      if (node.name.includes("Brows")) {
        node.material = new LineBasicMaterial({color: 0x000000});
        node.material.linewidth = 1;
        node.material.opacity = 0.5;
        node.material.transparent = true;
        node.visible = false;
      }

      if (node.name.includes("Teeth")) {

        node.receiveShadow = true;
        node.castShadow = true;
        node.material = new MeshStandardMaterial();
        node.material.roughness = 0.1;
        node.material.map = teethTexture;
        node.material.normalMap = teethNormalTexture;

        node.material.envMapIntensity = 0.7;


      }

      if (node.name.includes("Hair")) {
        node.material = new MeshStandardMaterial();
        node.material.map = hairTexture;
        node.material.alphaMap = hairAlphaTexture;
        node.material.normalMap = hairNormalTexture;
        node.material.roughnessMap = hairRoughnessTexture;
        
        node.material.transparent = true;
        node.material.depthWrite = false;
        node.material.side = 2;
        node.material.color.setHex(0x000000);
        
        node.material.envMapIntensity = 0.3;

      
      }

      if (node.name.includes("TSHIRT")) {
        node.material = new MeshStandardMaterial();

        node.material.map = tshirtDiffuseTexture;
        node.material.roughnessMap = tshirtRoughnessTexture;
        node.material.normalMap = tshirtNormalTexture;
        node.material.color.setHex(0xffffff);

        node.material.envMapIntensity = 0.5;


      }

      if (node.name.includes("TeethLower")) {
        morphTargetDictionaryLowerTeeth = node.morphTargetDictionary;
      }

    }

  });

  const [clips, setClips] = useState([]);
  const mixer = useMemo(() => new THREE.AnimationMixer(gltf.scene), []);

  useEffect(() => {

    if (speak === false)
      return;

    makeSpeech(text, api, storageKey)
    
    .then( response => {
      // console.log("makeSpeech called with text:", text);
      // console.log("makeSpeech response:", response.data);
      let { blendData, filename } = response.data || {};
      if (onReply) onReply(response.data);

      let newClips = [ 
        createAnimation(blendData, morphTargetDictionaryBody, 'HG_Body'), 
        createAnimation(blendData, morphTargetDictionaryLowerTeeth, 'HG_TeethLower') ];

      filename = base + filename;
        
      setClips(newClips);
      setAudioSource(filename);

    })
    .catch(err => {
      console.error(err, "Error in making speech");
      setSpeak(false);

    })

  }, [speak, text]);

  useEffect(() => {

    if (intro === false)
      return;

    makeSpeech2(message, api, storageKey)
    .then( response => {

    // console.log("makeSpeech2 response:", response.data);
    let { blendData, filename } = response.data || {};

    if (!blendData || !filename) {
      setIntro(false);
      return;
    }

      let newClips = [ 
        createAnimation(blendData, morphTargetDictionaryBody, 'HG_Body'), 
        createAnimation(blendData, morphTargetDictionaryLowerTeeth, 'HG_TeethLower') ];

      filename = base + filename;
        
      setClips(newClips);
      setAudioSource(filename);
      setIntro(false);

    })
    .catch(err => {
      console.error(err, "Error in making speech");
      setIntro(false);
    })

  }, []);

  let idleFbx = useFBX('/idle.fbx');
  let { clips: idleClips } = useAnimations(idleFbx.animations);

  idleClips[0].tracks = _.filter(idleClips[0].tracks, track => {
    return track.name.includes("Head") || track.name.includes("Neck") || track.name.includes("Spine2");
  });

  idleClips[0].tracks = _.map(idleClips[0].tracks, track => {

    if (track.name.includes("Head")) {
      track.name = "head.quaternion";
    }

    if (track.name.includes("Neck")) {
      track.name = "neck.quaternion";
    }

    if (track.name.includes("Spine")) {
      track.name = "spine2.quaternion";
    }

    return track;

  });

  useEffect(() => {

    let idleClipAction = mixer.clipAction(idleClips[0]);
    idleClipAction.play();

    let blinkClip = createAnimation(blinkData, morphTargetDictionaryBody, 'HG_Body');
    let blinkAction = mixer.clipAction(blinkClip);
    blinkAction.play();


  }, []);

  // Play animation clips when available
  useEffect(() => {

    if (playing === false)
      return;
    
    _.each(clips, clip => {
        let clipAction = mixer.clipAction(clip);
        clipAction.setLoop(THREE.LoopOnce);
        clipAction.play();

    });

  }, [playing]);

  
  useFrame((state, delta) => {
    mixer.update(delta);
  });


  return (
    <group name="avatar">
      <primitive object={gltf.scene} dispose={null} />
    </group>
  );
}


// Helper to get or create a unique conversationsId
function getOrCreateConversationId(storageKey = 'conversationsId') {
  let id = localStorage.getItem(storageKey);
  if (!id) {
    id = 'conv_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    localStorage.setItem(storageKey, id);
  }
  return id;
}

function makeSpeech(text, api = host, storageKey) {
  const conversationsId = getOrCreateConversationId(storageKey);
  return axios.post(api + '/talk', { text, conversationsId });
}

function makeSpeech2(text, api = host, storageKey) {
  const conversationsId = getOrCreateConversationId(storageKey);
  return axios.post(api + '/talk2', { text, conversationsId });
}

const STYLES = {
  area: {position: 'absolute', bottom:'10px', left: '10px', zIndex: 500, display: 'flex', flexDirection: 'column', background: '#222222', padding: '10px',  borderRadius: '5px', opacity: 0.5},
  text: {margin: '0px', width:'300px', padding: '5px', background: 'none', color: '#ffffff', fontSize: '1.2em', border: 'none'},
  question: {margin: '0px', width:'300px', padding: '5px', background: 'none', color: '#DC9BD4', fontSize: '1.2em', border: 'none'},
  speak: {padding: '10px', marginTop: '5px', display: 'block', color: '#222222', background: '#ffffff', border: 'None', maxWidth: '80px', borderRadius: '16px', cursor: 'pointer', fontSize: '1em'},
  area2: {position: 'absolute', top:'5px', right: '15px', zIndex: 500},
  label: {color: '#777777', fontSize:'0.8em'}
}

// Page settings. With no config, App renders the Cyrus Group assistant exactly as before.
const CYRUS_DEFAULTS = {
  api: host,
  base: host2,
  storageKey: 'conversationsId',
  greeting: "Hi there! I’m Arwen, your virtual assistant here at Cyrus Group. I can help you explore our web development services, walk you through our design and development process, or gather a few details so our team can provide a tailored solution for your project. How can I assist you today?",
  background: '/images/office3.jpeg',
  logoLarge: '/images/cyrusLogoLg.png',
  logoAlt: 'Cyrus Group Logo',
  // Black silk-look top with the Cyrus logo. Original white tee: '/images/tshirt_diffuseCyrusWt.png'
  // with '/images/tshirt_normal.webp' and '/images/tshirt_roughness.webp'.
  shirtTexture: '/images/attire/blouse_diffuseCyrusBlack.png',
  shirtNormal: '/images/attire/blouse_normal.webp',
  shirtRoughness: '/images/attire/blouse_roughness.webp',
  welcomeTitle: 'Welcome to Cyrus Group Virtual Assistant',
  showLogo: true,
  sceneLogo: {},            // optional { image, position, scale } for the 3D logo
  backgroundCover: false,   // true = crop background to fill the window instead of stretching
  onReply: null,
  renderOverlay: null,
  resetMessageAfterListen: true,  // clear "Listening..." once the transcript arrives
  legacyControls: false,          // true = old bottom-left Speak panel instead of the shared bar
  dockTheme: 'cyrus',
  dockPlaceholder: 'Type your message, email or phone…',
  dockNote: null,
  renderControls: null      // optional replacement for the bottom-left Speak panel
};

function App({ config = {} }) {
  const cfg = { ...CYRUS_DEFAULTS, ...config };
  const [message, setMessage] = useState(cfg.greeting);
  const [lastReply, setLastReply] = useState(cfg.greeting);
  const handleReply = (data) => {
    // Older servers don't send the reply text; show nothing rather than a stale line.
    if (data) setLastReply(data.reply || '');
    if (cfg.onReply) cfg.onReply(data);
  };
  const audioPlayer = useRef();
  const [intro, setIntro] = useState(true);
  const [speak, setSpeak] = useState(false);
  const [text, setText] = useState("👇👇👇👇");
  const [audioSource, setAudioSource] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState("Requesting...");

  const globalCtxRef = useRef(null);
  const audioConnected = useRef(false);
  const audioPrimedRef = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!globalCtxRef.current && AudioContext) {
      globalCtxRef.current = new AudioContext();
    }
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem("audioPrimed") === "true") {
      setReady(true);
    }
  }, []);

  /* === helper to unlock audio on user tap === */
  const primeAudio = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    window._globalCtx = window._globalCtx || new AudioContext();
    if (window._globalCtx.state === "suspended") {
      window._globalCtx.resume();
    }
    const el = audioPlayer.current?.audioEl?.current;
    if (el) {
      el.muted = true;
      el.play()
        .then(() => {
          el.pause();
          el.currentTime = 0;
          el.muted = false;
          // console.log("Audio primed ✅");
          setReady(true);
        })
        .catch((e) => console.warn("Audio priming failed", e));
    } else {
      setReady(true);
      sessionStorage.setItem("audioPrimed", "true");
    }
  };

  let recognition = null;
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
  } else {
    console.warn("SpeechRecognition is not supported in this browser.");
  }

  // End of play
    const handleListen = async () => {
      setMessage("Listening...");

      // Do we have native Web Speech?
      if (recognition) {
        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          if (cfg.resetMessageAfterListen) setMessage('');
          setText(transcript);
          setSpeak(true);
        };
        recognition.onerror = (e) => {
          console.error(e);
          setMessage("Speech recognition error. Falling back to Whisper.");
          // Fallback if native fails
          handleWhisperFallback();
        };
        recognition.start();
      } else {
        // No native SpeechRecognition — go straight to Whisper
        handleWhisperFallback();
      }
    };

// fallback function
    async function handleWhisperFallback() {
      const transcript = await recordAndSendToWhisper(cfg.api);
      if (transcript) {
        if (cfg.resetMessageAfterListen) setMessage('');
        setText(transcript);
        setSpeak(true); // triggers avatar/audio generation
      } else {
        setMessage("Could not get speech input.");
      }
    }
  
  
  // Send typed text through the same pipeline as the mic (used by the demo text box)
  const sendText = (value) => {
    const t = (value || '').trim().substring(0, 200);
    if (!t || speak) return;
    setText(t);
    setSpeak(true);
  };

  // Speak button: cancel if busy, otherwise start listening (shared by both control layouts)
  const onSpeakClick = () => {
              // If we're already processing speech or listening, cancel everything
              if (speak || message === "Listening...") {
                setSpeak(false);
                setMessage("Cancelled.");
                setText("");
                setAudioSource(null); // Stops current audio immediately
                if (recognition) {
                  recognition.abort(); // Stops listening if active
                }
                return;
              }

              // Otherwise — start listening
              const AudioContext = window.AudioContext || window.webkitAudioContext;
              window._globalCtx = window._globalCtx || new AudioContext();
              if (window._globalCtx.state === "suspended") {
                window._globalCtx.resume();
              }

              handleListen();
            };

  function playerEnded(e) {
    setAudioSource(null);
    setSpeak(false);
    setPlaying(false);
  }

  // Player is read
  function playerReady(e) {
    audioPlayer.current.audioEl.current.play();
    setPlaying(true);

  }  

    // Force playback when a new audio source is set and handle autoplay blocks
    // connect the <audio> element to the global context once (needed for iPhone)
    useEffect(() => {
      const el = audioPlayer.current?.audioEl?.current;
      if (!el || !window._globalCtx) return;

      if (!el._connected) {
        try {
          const src = window._globalCtx.createMediaElementSource(el);
          src.connect(window._globalCtx.destination);
          el._connected = true;
        } catch (e) {
          // ignore InvalidStateError if already connected
        }
      }
    }, []);

    useEffect(() => {
  const el = audioPlayer.current?.audioEl?.current;
  if (!el || !audioSource) return;

  // === CRITICAL: Stop any currently playing audio first ===
  el.pause();
  el.currentTime = 0; // Reset to beginning (helps avoid glitches)

  const playAudio = () => {
    el.play()
      .then(() => {
        console.log("Audio playing ✔");
        setPlaying(true);
      })
      .catch(err => {
        console.warn("Playback failed:", err);
        setPlaying(false);
      });
  };

  // For Safari/iOS — direct play (already handled separately above)
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

  if (isSafari) {
    if (window._globalCtx && window._globalCtx.state === "suspended") {
      window._globalCtx.resume();
    }
    el.crossOrigin = "anonymous";
    el.load(); // Important: forces reload of new src
    playAudio();
    return;
  }

  // For Chrome/Firefox/etc — wait for load events
  el.load(); // Ensures new src is loaded

  const handleCanPlay = () => {
    playAudio();
    el.removeEventListener("canplaythrough", handleCanPlay);
    el.removeEventListener("loadeddata", handleCanPlay);
  };

  el.addEventListener("canplaythrough", handleCanPlay);
  el.addEventListener("loadeddata", handleCanPlay);

  // Cleanup
  return () => {
    el.removeEventListener("canplaythrough", handleCanPlay);
    el.removeEventListener("loadeddata", handleCanPlay);
  };
}, [audioSource]);

  // Request microphone permissions
    const requestPermissions = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      // console.log("Microphone access granted");

      setPermissionStatus("Microphone access granted. Please accept data collection to continue.");
    } catch (err) {
      console.error("Microphone permission denied:", err);
      setPermissionStatus("Microphone access denied. Please allow it to use voice features.");
    }
  };

  const handleConsent = () => {
    try {
      // Create or resume audio context on Chrome
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      if (ctx.state === "suspended") {
        ctx.resume().then(() => console.log("AudioContext resumed after user gesture"));
      }
    } catch (e) {
      console.warn("Could not initialize audio context:", e);
    }

    localStorage.setItem("userConsent", "true");
    setHasConsent(true);
  };


  useEffect(() => {
    const saved = localStorage.getItem("userConsent");
    
    if (saved === "true") {
      setHasConsent(true);
    }
  }, []);

  const resumeAudio = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    window._globalCtx = window._globalCtx || new AudioContext();
    if (window._globalCtx.state === "suspended") {
      window._globalCtx.resume();
    }
  };
  
  return (
    <div className="full">
      {!hasConsent ? (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          // Background image:
          backgroundImage: `url('${cfg.background}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          zIndex: 9999
        }}
      >
        {/* Semi-transparent overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.75)", // black with 75% opacity
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            padding: "2rem",
            color: "#fff"
          }}
        >
            {/* === Logo Section === */}
        <img
          src={cfg.logoLarge}
          alt={cfg.logoAlt}
          style={{
            width: "100%",
            maxWidth: "600px",
            marginBottom: "1.5rem",
            borderRadius: "8px",            // Optional: rounded logo corners
            objectFit: "contain"
          }}
        />
          <h2>{cfg.welcomeTitle}</h2>
          <p>
            To continue, please allow access to your microphone and confirm you consent to data collection for improving your experience.
          </p>
          <p style={{ marginTop: "10px" }}>{permissionStatus}</p>

            {/* === Consent checkbox appears first === */}
        <div style={{ marginTop: "20px", marginBottom: "10px" }}>
          <label style={{ display: "block", marginBottom: "10px" }}>
            <input type="checkbox" id="consentCheck" /> I consent to microphone usage and data collection.
          </label>
        </div>

          <div style={{ marginTop: "20px" }}>
          <button
            onClick={() => {
              // must be inside this user gesture for iPhone
              navigator.mediaDevices
                .getUserMedia({ audio: true })
                .then(() => {
                  // console.log("Microphone access granted ✅");
                  setPermissionStatus(
                    "Microphone access granted. Please accept data collection to continue."
                  );
                })
                .catch((err) => {
                  console.error("Microphone permission denied:", err);
                  setPermissionStatus(
                    "Microphone access denied. Please allow it to use voice features."
                  );
                });
            }}
            style={{
              background: "#f687b3",
              color: "#333",
              border: "none",
              padding: "10px 20px",
              margin: "5px",
              fontSize: "1em",
              cursor: "pointer",
              borderRadius: "16px",
            }}
          >
            Request Microphone Access
          </button>
          </div>

          <div style={{ marginTop: "10px" }}>
            {/* <label style={{ display: "block", marginBottom: "10px" }}>
              <input type="checkbox" id="consentCheck" />{" "}
              I consent to microphone usage and data collection.
            </label> */}
            <button
              onClick={ () => {
                resumeAudio();
                handleConsent();
              }}
              disabled={!document.getElementById("consentCheck")?.checked}
              style={{
                background: "#793ef9",
                color: "#fff",
                border: "none",
                padding: "10px 20px",
                fontSize: "1em",
                cursor: "pointer",
                borderRadius: "16px", 
                opacity: document.getElementById("consentCheck")?.checked
                  ? 1
                  : 0.5
              }}
            >
              Continue
            </button>
          </div>
        </div>
  </div>
      ) : !ready ? (        // 👈 second layer : show Tap‑to‑Start overlay
            <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          // Background image:
          backgroundImage: `url('${cfg.background}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          zIndex: 9999
        }}
      >
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.7)",
          color: "#fff",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",

        }}
      >
        <img
          src={cfg.logoLarge}
          alt={cfg.logoAlt}
          style={{
            width: "100%",
            maxWidth: "600px",
            marginBottom: "1.5rem",
            borderRadius: "8px",            // Optional: rounded logo corners
            objectFit: "contain"
          }}
        />
        <h2 style={{ marginBottom: "1rem" }}>Tap to Start our AI Assistant</h2>
        <button
          onClick={primeAudio}          // 👈 call the helper we added earlier
          style={{
            background: "#793ef9",
            color: "#fff",
            border: "none",
            padding: "8px 20px",
            fontSize: "1.1em",
            borderRadius: "20px",
            cursor: "pointer",
          }}
        >
          Start
        </button>
      </div>
      </div>
      ) : (
        <>
          {/* === Your existing UI BELOW === */}
          {cfg.renderControls ? cfg.renderControls({ message, text, speak, onSpeak: onSpeakClick, sendText, lastReply }) : !cfg.legacyControls ? (
            <ControlDock
              theme={cfg.dockTheme}
              arwinText={message === 'Listening...' ? 'Listening…' : lastReply}
              guestText={text}
              speak={speak}
              listening={message === 'Listening...'}
              onSpeak={onSpeakClick}
              onSend={sendText}
              placeholder={cfg.dockPlaceholder}
              note={cfg.dockNote}
            />
          ) : (
          <div style={STYLES.area}>
            <textarea
              rows={4}
              type="text"
              style={STYLES.text}
              value={message}
              onChange={(e) => setText(e.target.value.substring(0, 200))}
            />
            <textarea
              rows={4}
              type="text"
              style={STYLES.question}
              value={text}
              onChange={(e) => setText(e.target.value.substring(0, 200))}
            />
          <button
            onClick={onSpeakClick}
            style={STYLES.speak}
          >
              {speak ? "Running…" : "Speak"}
          </button>
          </div>
          )}

          <ReactAudioPlayer
            crossOrigin="anonymous"
            src={audioSource}
            ref={audioPlayer}
            onEnded={playerEnded}
            onCanPlayThrough={playerReady}
          />

          <Canvas dpr={2} onCreated={(ctx) => {
              ctx.gl.physicallyCorrectLights = true;
            }}>
            <OrthographicCamera makeDefault zoom={1700} position={[0, 1.65, 1]} />
            <OrbitControls target={[0, 1.65, 0]} />

            <Suspense fallback={null}>
              <Environment
                background={false}
                files="/images/photo_studio_loft_hall_1k.hdr"
              />
            </Suspense>

            <Suspense fallback={null}><Bg image={cfg.background} cover={cfg.backgroundCover} /></Suspense>
            {cfg.showLogo && <Suspense fallback={null}><Logo {...cfg.sceneLogo} /></Suspense>}
            <Suspense fallback={null}>
              <Avatar
                avatar_url="/model.glb"
                speak={speak}
                setSpeak={setSpeak}
                text={text}
                setAudioSource={setAudioSource}
                playing={playing}
                intro={intro}
                message={message}
                setIntro={setIntro}
                api={cfg.api}
                base={cfg.base}
                shirtTexture={cfg.shirtTexture}
                shirtNormal={cfg.shirtNormal}
                shirtRoughness={cfg.shirtRoughness}
                storageKey={cfg.storageKey}
                onReply={handleReply}
              />
            </Suspense>
          </Canvas>

          {cfg.renderOverlay && cfg.renderOverlay({ sendText, speak })}

          <Loader dataInterpolation={(p) => `Please turn your mic and audio on\nLoading... please wait`} />
        </>
      )}
    </div>
  );
}

function Bg({ image = '/images/office3.jpeg', cover = false }) {
  const { scene, size } = useThree();
  const texture = useTexture(image);
  texture.encoding = sRGBEncoding; // Ensure correct color encoding

  // cover=true crops the image to fill the window (like CSS background-size: cover)
  // instead of stretching it. The Cyrus page keeps the original stretch behavior.
  useEffect(() => {
    if (cover && texture.image) {
      const imageAspect = texture.image.width / texture.image.height;
      const viewAspect = size.width / size.height;
      const ratio = viewAspect / imageAspect;
      if (ratio > 1) {
        texture.repeat.set(1, 1 / ratio);
        texture.offset.set(0, (1 - 1 / ratio) / 2);
      } else {
        texture.repeat.set(ratio, 1);
        texture.offset.set((1 - ratio) / 2, 0);
      }
      texture.needsUpdate = true;
    }
    scene.background = texture;
  }, [cover, texture, size.width, size.height, scene]);

  return null;
}

function Logo({ image = '/images/cyrusLogoBlk.png', position = [-.2, 1.8, -0], scale = [.2, .04, 1] }) {
  const texture = useTexture(image);
  texture.encoding = sRGBEncoding; // Ensure correct color encoding

  // Adjust position and scale based on your scene
  return (
    <mesh position={position} scale={scale}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent={true} />
    </mesh>
  );
}

export default App;
