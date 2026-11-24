"use client"
import { useRef, useState } from "react";
import type { ObjectDetection } from "@tensorflow-models/coco-ssd";
import { model } from "@tensorflow/tfjs";
export default function Home() {
  const [error, setError] = useState("")
  const [isCameraOn, setIsCameraOn] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const emptySinceRef = useRef<number | null>(null)
  const hasAlertedRef = useRef<boolean>(false)
  const hasSeenPersonRef = useRef<boolean>(false)
  const modelRef = useRef<ObjectDetection | null>(null)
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
    } catch (error) {
      setError("camer neej chadsangvi")
    }


  }
  const stopCamera = async () => {
    const stream = videoRef.current?.srcObject
    if (stream instanceof MediaStream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      })
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
      setIsCameraOn(false)
    }


  }
  const checkPresence = (personDetected: boolean) => {
    if (personDetected) {
      emptySinceRef.current = null
      hasAlertedRef.current = false
      hasSeenPersonRef.current = true
      return
    }
    if (!hasSeenPersonRef.current) {
      return
    }
    if (emptySinceRef.current === null) {
      emptySinceRef.current = performance.now()

    }
    const elapsed = performance.now() - emptySinceRef.current
    console.log(elapsed / 1000)
    if (elapsed >= 20000 && !hasAlertedRef.current) {
      hasAlertedRef.current = true
      console.log("Oroog shalgan uu")
    }


  }
  const loadModel = async () => {
    try {
      await import("@tensorflow/tfjs")
      const cocoSsd = await import("@tensorflow-models/coco-ssd")
      modelRef.current = await cocoSsd.load()
      console.log("AI model belen")
      if (modelRef.current) {
        return
      }
    } catch (error) {
      setError("AI model achaalj chadsangvi")
    }
  }
  return <div>
    <h1>cameriin hynalt</h1>
    <p>{isCameraOn ? "camer asaalttai" : "camer untraalttai"} </p>
    <p>{error}</p>
    <video ref={videoRef} autoPlay muted playsInline />
    <button disabled={isCameraOn} className="border rounded-2xl" onClick={startCamera}>camera asaah</button>
    <button disabled={!isCameraOn} onClick={stopCamera} className="border rounded-2xl" >camera untraah</button>
    <div className="w-50 h-10  ">
      <button className="border rounded-2xl" onClick={(() => checkPresence(true))}>hvn ilersen</button>
      <button className="border rounded-2xl" onClick={(() => checkPresence(false))}>hvn ilreegvi</button>
      <button onClick={loadModel} className="border">AI model achaalah</button>
    </div>
  </div>
}
