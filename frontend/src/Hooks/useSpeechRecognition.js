import { useCallback, useEffect, useRef, useState } from "react";

const getSpeechRecognitionAPI = () =>
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition || null
    : null;

export const useSpeechRecognition = () => {
  const SpeechRecognitionAPI = getSpeechRecognitionAPI();
  const browserSupportsSpeechRecognition = Boolean(SpeechRecognitionAPI);

  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [isMicrophoneAvailable, setIsMicrophoneAvailable] = useState(true);

  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);

  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;
      if (recognition) {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        try {
          recognition.abort();
        } catch {
          // Ignore errors when aborting an inactive recognition instance.
        }
        recognitionRef.current = null;
      }
      listeningRef.current = false;
    };
  }, []);

  const startListening = useCallback(
    ({ language = "en-US" } = {}) => {
      const API = getSpeechRecognitionAPI();
      if (!API || listeningRef.current) {
        return false;
      }

      if (!recognitionRef.current) {
        recognitionRef.current = new API();
      }

      const recognition = recognitionRef.current;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        let combined = "";
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0]?.transcript || "";
        }
        setTranscript(combined.trim());
      };

      recognition.onerror = (event) => {
        if (
          event?.error === "not-allowed" ||
          event?.error === "service-not-allowed"
        ) {
          setIsMicrophoneAvailable(false);
        }
        listeningRef.current = false;
        setListening(false);
      };

      recognition.onend = () => {
        listeningRef.current = false;
        setListening(false);
      };

      setTranscript("");

      try {
        recognition.start();
        listeningRef.current = true;
        setListening(true);
        return true;
      } catch (err) {
        if (!(err instanceof DOMException)) {
          setIsMicrophoneAvailable(false);
        }
        listeningRef.current = false;
        setListening(false);
        return false;
      }
    },
    []
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current && listeningRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore errors when stopping an inactive recognition instance.
      }
      listeningRef.current = false;
      setListening(false);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript("");
  }, []);

  return {
    transcript,
    listening,
    isMicrophoneAvailable,
    browserSupportsSpeechRecognition,
    startListening,
    stopListening,
    resetTranscript,
  };
};
