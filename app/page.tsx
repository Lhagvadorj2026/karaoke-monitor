"use client"
import { use, useEffect, useRef, useState } from "react";
import type { ObjectDetection } from "@tensorflow-models/coco-ssd";
import { exp, model, step } from "@tensorflow/tfjs";
import { Ephesis, Fascinate, Rethink_Sans } from "next/font/google";
const ALERT_AFTER_MS = 20000
export default function Home() {
  const [error, setError] = useState("")
  const [isCameraOn, setIsCameraOn] = useState(false)
  const [isModelReady, setIsModelReady] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)


  const videoRef = useRef<HTMLVideoElement>(null)
  const emptySinceRef = useRef<number | null>(null)
  const hasAlertedRef = useRef<boolean>(false)
  const hasSeenPersonRef = useRef<boolean>(false)
  const modelRef = useRef<ObjectDetection | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isBusyRef = useRef<boolean>(false)
  const resetPresence = () => {
    emptySinceRef.current = null
    hasAlertedRef.current = false
    hasSeenPersonRef.current = false

  }
  const startCamera = async () => {
    try {
      setError("")
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsCameraOn(true)
      }
    } catch (err) {
      setError("camer neej chadsangvi")
    }
  }
  const stopDetection = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setIsDetecting(false)
  }
  const stopCamer = () => {
    stopDetection()
    const stream = videoRef.current?.srcObject
    if (stream instanceof MediaStream) {
      stream.getTracks().forEach((track) => track.stop())
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null

    }
    setIsCameraOn(false)
    resetPresence()
  }
  const speak = () => {
    const message = new SpeechSynthesisUtterance("Өрөөг шалгана уу")
    const voices = speechSynthesis.getVoices()
    const mnVoice = voices.find((v) => v.lang.toLowerCase().startsWith("mn"))
    if (mnVoice) {
      message.voice = mnVoice
      message.lang = mnVoice.lang
    } else {
      message.lang = "mn-MN"
    }
    speechSynthesis.cancel()
    speechSynthesis.speak(message)
  }
  const checkPresence = (personDetected: boolean) => {
    if (personDetected) {
      emptySinceRef.current = null
      hasAlertedRef.current = false
      hasSeenPersonRef.current = true
      return
    }
    if (emptySinceRef.current === null) {
      emptySinceRef.current = performance.now()
    }
    const elapsed = performance.now() - emptySinceRef.current
    console.log(elapsed / 1000)
    if (elapsed >= ALERT_AFTER_MS && hasAlertedRef.current) {
      speak()
      hasAlertedRef.current = true
      console.log("Oroog shalgan uu")
    }

  }
  const loadModel = async () => {
    if (modelRef.current) return
    try {
      setError("")
      await import("@tensorflow/tfjs")
      const cocoSsd = await import("@tensorflow-models/coco-ssd")
      modelRef.current = await cocoSsd.load()
      setIsModelReady(true)
      console.log("AI model belen")
    } catch (err) {
      setError("AI model achaalj chadsangvi")
    }
  }
  const detectPerson = async () => {
    if (isBusyRef.current) return
    if (!modelRef.current || !videoRef.current) return
    const video = videoRef.current
    if (video.videoHeight === 0 || video.videoHeight === 0) return
    isBusyRef.current = true
    try {
      const predictions = await modelRef.current.detect(video)
      const personDetected = predictions.some(
        (prediction) => prediction.class === "person"

      )
      checkPresence(personDetected)
    } catch (err) {
      console.error(err)
    } finally {
      isBusyRef.current = false
    }
  }
  const startDetection = () => {
    if (intervalRef.current) return
    if (!modelRef.current) {
      setError("Эхлээд AI model ачаалана уу")
      return
    }
    setError("")
    //hotoch duug zovshoorohiin tuld hereglegchiin tovshilt deer neg udaa "idevhjvvlne"
    speechSynthesis.speak(new SpeechSynthesisUtterance(""))
    intervalRef.current = setInterval(detectPerson, 1000)
    setIsDetecting(true)
  }
  //voice jagsaaltiig belen boltol hvleeh
  useEffect(() => {
    const onVoice = () => {
      console.log(speechSynthesis.getVoices().map((v) => v.lang))

    }
    speechSynthesis.addEventListener("voiceschanged", onVoice)
    return () => speechSynthesis.removeEventListener("voiceschanged", onVoice)
  }, [])
}
// "use client"
// import { useRef, useState } from "react";
// import type { ObjectDetection } from "@tensorflow-models/coco-ssd";
// import { model } from "@tensorflow/tfjs";
// export default function Home() {
//   const [error, setError] = useState("")
//   const [isCameraOn, setIsCameraOn] = useState(false)
//   const videoRef = useRef<HTMLVideoElement>(null)
//   const emptySinceRef = useRef<number | null>(null)
//   const hasAlertedRef = useRef<boolean>(false)
//   const hasSeenPersonRef = useRef<boolean>(false)
//   const modelRef = useRef<ObjectDetection | null>(null)
//   const startCamera = async () => {
//     try {
//       setError("")
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: true,
//         audio: false
//       })
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream
//         setIsCameraOn(true)
//       }
//     } catch (error) {
//       setError("camer neej chadsangvi")
//     }


//   }
//   const stopCamera = async () => {
//     const stream = videoRef.current?.srcObject
//     if (stream instanceof MediaStream) {
//       stream.getTracks().forEach((track) => {
//         track.stop();
//       })
//     }
//     if (videoRef.current) {
//       videoRef.current.srcObject = null
//       setIsCameraOn(false)
//     }


//   }
//   const checkPresence = (personDetected: boolean) => {
//     if (personDetected) {
//       emptySinceRef.current = null
//       hasAlertedRef.current = false
//       hasSeenPersonRef.current = true
//       return
//     }
//     if (!hasSeenPersonRef.current) {
//       return
//     }
//     if (emptySinceRef.current === null) {
//       emptySinceRef.current = performance.now()

//     }
//     const elapsed = performance.now() - emptySinceRef.current
//     console.log(elapsed / 1000)
//     if (elapsed >= 20000 && !hasAlertedRef.current) {
//       const voices = speechSynthesis.getVoices()
//       console.log(voices.map((voice) => voice.lang))
//       const message = new SpeechSynthesisUtterance("Өрөөг шалгана уу")
//       message.lang = "mn-MN"
//       speechSynthesis.speak(message)
//       hasAlertedRef.current = true
//       console.log("Oroog shalgan uu")
//     }


//   }
//   const loadModel = async () => {
//     try {
//       await import("@tensorflow/tfjs")
//       const cocoSsd = await import("@tensorflow-models/coco-ssd")
//       modelRef.current = await cocoSsd.load()
//       console.log("AI model belen")
//       if (modelRef.current) {
//         return
//       }
//     } catch (error) {
//       setError("AI model achaalj chadsangvi")
//     }
//   }
//   const detectPerson = async () => {
//     if (!modelRef.current || !videoRef.current) {
//       return
//     }
//     const model = modelRef.current
//     const video = videoRef.current
//     if (video.videoWidth === 0 || video.videoHeight === 0) {
//       return
//     }
//     const predictions = await model.detect(video)
//     const personDetected = predictions.some((prediction) => {
//       return prediction.class === "person"
//     })
//     checkPresence(personDetected)
//   }
//   const startDetection = () => {
//     setInterval(() => {
//       detectPerson()
//     }, 1000)
//   }
//   return <div>
//     <h1>cameriin hynalt</h1>
//     <p>{isCameraOn ? "camer asaalttai" : "camer untraalttai"} </p>
//     <p>{error}</p>
//     <video ref={videoRef} autoPlay muted playsInline />
//     <button disabled={isCameraOn} className="border rounded-2xl" onClick={startCamera}>camera asaah</button>
//     <button disabled={!isCameraOn} onClick={stopCamera} className="border rounded-2xl" >camera untraah</button>
//     <div className="w-50 h-10  ">
//       <button className="border rounded-2xl" onClick={(() => checkPresence(true))}>hvn ilersen</button>
//       <button className="border rounded-2xl" onClick={(() => checkPresence(false))}>hvn ilreegvi</button>
//       <button onClick={loadModel} className="border">AI model achaalah</button>
//       <button onClick={startDetection}>ilervvlelt ihlvvleh</button>
//       <button
//         onClick={() => {
//           console.log(speechSynthesis.getVoices())
//           const mongolianVoices = speechSynthesis
//             .getVoices()
//             .filter((voice) => voice.lang.toLowerCase().includes("mn"))

//           console.log(mongolianVoices)
//         }}
//       >
//         Voice шалгах
//       </button>
//     </div>
//   </div>
// }
