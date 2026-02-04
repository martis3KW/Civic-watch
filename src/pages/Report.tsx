import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Camera, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { sendIssueEmail, generateConfirmationEmailTemplate } from "@/integrations/emailService";
import ImageCropper from "@/components/ImageCropper";

const Report = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    landmark: "",
    latitude: null as number | null,
    longitude: null as number | null,
    reporterName: "",
    reporterEmail: "",
  });
  const [isSubmitting, setSubmitting] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageSource, setImageSource] = useState<"camera" | "upload" | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [tempImageSrc, setTempImageSrc] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  // No authentication required anymore - removed useEffect redirect

  const handleAutoGenerate = () => {
    if (!form.title.trim()) {
      toast.error("Please enter the issue title first.");
      return;
    }

    // Generate a mini 8-line matter based on the title
    const title = form.title.trim();
    const generatedDescription = `Subject: Detailed Report Regarding "${title}"

To Whom It May Concern,

I am writing to formally report an issue I observed regarding "${title}".
This situation currently presents a potential hazard/inconvenience to the local community and requires attention.
Observation indicates that the issue has persisted for some time and may worsen if left unattended.
The specific location is accessible, allowing for a straightforward assessment by the relevant authorities.
Impact on the immediate area includes potential safety risks or disruption to daily activities.
I kindly request that a maintenance team inspects this matter at their earliest convenience.
Prompt resolution would greatly benefit the neighborhood and ensure public safety.

Thank you for your time and dedication to improving our community infrastructure.`;

    setForm(prev => ({ ...prev, description: generatedDescription }));
    toast.success("Description auto-generated!");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error("Please select an image file");
        return;
      }

      const url = URL.createObjectURL(file);
      setTempImageSrc(url);
      setShowCropper(true);

      // Clear input so same file can be selected again
      event.target.value = '';
    }
  };

  const handleLocation = () => {
    if (navigator.geolocation) {
      toast.info("Acquiring location...");
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          try {
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            );
            const data = await response.json();
            setForm(prev => ({
              ...prev,
              latitude,
              longitude,
              location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
              address: data.localityInfo?.administrative?.[2]?.name || '',
              city: data.city || data.locality || '',
              state: data.principalSubdivision || '',
              zipCode: data.postcode || '',
              landmark: data.locality || '',
            }));
            toast.success("Location captured");
          } catch (error) {
            setForm(prev => ({
              ...prev,
              latitude,
              longitude,
              location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
            }));
            toast.success("Location coordinates captured");
          }
        },
        () => toast.error("Unable to get location")
      );
    } else toast.error("Geolocation not supported");
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "environment" }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        setImageSource("camera");
      }
    } catch (err) {
      toast.error("Unable to access camera");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const context = canvasRef.current.getContext("2d");
    if (!context) return;

    const video = videoRef.current;
    canvasRef.current.width = video.videoWidth;
    canvasRef.current.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvasRef.current.width, canvasRef.current.height);

    canvasRef.current.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        setTempImageSrc(url);
        setShowCropper(true);
        setImageSource("camera"); // Remember source

        const stream = videoRef.current!.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        setCameraActive(false);
      }
    }, "image/jpeg", 0.95);
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
    setImageSource(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Title and description are required");
      return;
    }

    setSubmitting(true);
    try {
      const issueData = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        reporterId: user?.uid || "anonymous",
        reporterName: form.reporterName.trim() || user?.displayName || "Anonymous",
        reporterEmail: form.reporterEmail.trim() || user?.email || undefined,
        imageFile: imageFile,
        latitude: form.latitude,
        longitude: form.longitude,
        address: form.address,
        city: form.city,
        state: form.state,
        zipCode: form.zipCode,
        landmark: form.landmark,
        category: "General",
      };

      const { id: issueId } = await import("@/integrations/issueService").then(m => m.createIssue(issueData));

      // Only send email if reporter provided email
      const emailToUse = form.reporterEmail.trim() || user?.email;
      if (emailToUse) {
        try {
          const { generateIssuePDF } = await import("@/utils/pdf");
          const reporterName = form.reporterName.trim() || user?.displayName || user?.email || "Reporter";
          const createdAt = new Date();
          const pdfBlob = await generateIssuePDF({
            id: issueId,
            title: form.title,
            description: form.description,
            locationText: form.location,
            reporterEmail: emailToUse,
            reporterName: reporterName,
            createdAt,
            imageUrl: previewUrl ?? null,
          });

          const blobToBase64 = (blob: Blob): Promise<string> => {
            return new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
          };
          const base64Pdf = await blobToBase64(pdfBlob);
          const base64Content = base64Pdf.split(",")[1];

          await sendIssueEmail({
            to: emailToUse,
            subject: `Issue Reported: ${form.title}`,
            html: generateConfirmationEmailTemplate({
              title: form.title,
              issueId: issueId,
              reporterName,
              description: form.description,
              locationText: form.location || undefined,
              createdAt,
            }),
            attachments: [{
              filename: `issue-${issueId}.pdf`,
              content: base64Content,
              type: "application/pdf",
              disposition: "attachment",
              encoding: "base64",
            }],
          });
        } catch (err) {
          console.error("Post-submission tasks failed", err);
          toast.warning("Issue submitted, but email notification failed.");
        }
      }

      toast.success("Issue submitted successfully!");
      setForm({
        title: "", description: "", location: "", address: "", city: "",
        state: "", zipCode: "", landmark: "", latitude: null, longitude: null,
        reporterName: "", reporterEmail: ""
      });
      setPreviewUrl(null);
      setImageFile(null);
      setImageSource(null);
      navigate("/issues");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit issue");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative pb-20">
      <div className="absolute top-[-10%] left-[-20%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-20%] w-[60%] h-[60%] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />

      <Navbar />

      <main className="container mx-auto px-4 pt-24 md:pt-32 max-w-4xl relative z-10">
        <div className="text-center mb-10 space-y-4 animate-fade-in">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-2">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-hero">
            Report an Issue
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            Help us improve your community by reporting infrastructure or safety concerns.
          </p>
        </div>

        <Card className="border-border/50 bg-card/50 backdrop-blur-xl shadow-glass overflow-hidden animate-slide-up">
          <CardContent className="p-0">
            <div className="grid md:grid-cols-5 h-full">
              {/* Left Side: Image Upload/Preview */}
              <div className="md:col-span-2 bg-muted/30 p-8 border-r border-border/50 flex flex-col items-center justify-center min-h-[300px] relative group">
                {cameraActive ? (
                  <div className="relative w-full h-full rounded-xl overflow-hidden shadow-inner bg-black">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <canvas ref={canvasRef} className="hidden" />
                    <Button
                      onClick={capturePhoto}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full w-12 h-12 p-0 shadow-lg border-2 border-white"
                      variant="destructive"
                    >
                      <div className="w-10 h-10 rounded-full bg-white/90" />
                    </Button>
                    <Button
                      onClick={stopCamera}
                      className="absolute top-2 right-2 rounded-full w-8 h-8 p-0 bg-black/50 hover:bg-black/70 text-white"
                      variant="ghost"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : previewUrl ? (
                  <div className="relative w-full h-full rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-all">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => { setPreviewUrl(null); setImageFile(null); }}>
                        Remove
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2 text-primary">
                      <Camera className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Add Photo</h3>
                      <p className="text-sm text-muted-foreground">Required for verification</p>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button variant="outline" size="sm" onClick={() => document.getElementById('file-upload')?.click()}>
                        <Upload className="w-4 h-4 mr-2" /> Upload
                      </Button>
                      <Input
                        id="file-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                      <Button variant="default" size="sm" onClick={startCamera}>
                        <Camera className="w-4 h-4 mr-2" /> Camera
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Side: Form Details */}
              <div className="md:col-span-3 p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-base font-medium">Issue Title</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Broken Streetlight on Main St"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="h-12 text-lg bg-background/50 border-input/50 focus:ring-primary/50"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="description" className="text-base font-medium">Description</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleAutoGenerate}
                        className="text-xs h-7 text-primary hover:text-primary/80 hover:bg-primary/5"
                        disabled={!form.title}
                      >
                        <Sparkles className="w-3 h-3 mr-1" /> Auto-Generate
                      </Button>
                    </div>
                    <Textarea
                      id="description"
                      placeholder="Describe the issue in detail..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="min-h-[200px] bg-background/50 border-input/50 focus:ring-primary/50 resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base font-medium">Location</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Coordinates"
                        value={form.location}
                        readOnly
                        className="bg-muted/30 border-input/50"
                      />
                      <Button variant="outline" size="icon" onClick={handleLocation} title="Get Current Location">
                        <MapPin className="w-4 h-4 text-primary" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="landmark" className="text-sm">Landmark</Label>
                        <Input
                          id="landmark"
                          placeholder="Nearby landmark"
                          value={form.landmark}
                          onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="zipCode" className="text-sm">Zip/Postal Code</Label>
                        <Input
                          id="zipCode"
                          placeholder="Postal Code"
                          value={form.zipCode}
                          onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city" className="text-sm">City</Label>
                        <Input
                          id="city"
                          placeholder="City"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state" className="text-sm">State/Province</Label>
                        <Input
                          id="state"
                          placeholder="State"
                          value={form.state}
                          onChange={(e) => setForm({ ...form, state: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-sm">Address</Label>
                      <Input
                        id="address"
                        placeholder="Street Address"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Contact Information (Optional) */}
                  {!user && (
                    <div className="space-y-4 pt-4 border-t border-border/30 mt-6">
                      <div>
                        <Label className="text-base font-medium">Contact Information (Optional)</Label>
                        <p className="text-sm text-muted-foreground mt-1">Provide your details to receive updates about this issue.</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="reporterName" className="text-sm">Your Name</Label>
                          <Input
                            id="reporterName"
                            placeholder="Full Name"
                            value={form.reporterName}
                            onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
                            className="bg-background/50 border-input/50"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reporterEmail" className="text-sm">Your Email</Label>
                          <Input
                            id="reporterEmail"
                            type="email"
                            placeholder="email@example.com"
                            value={form.reporterEmail}
                            onChange={(e) => setForm({ ...form, reporterEmail: e.target.value })}
                            className="bg-background/50 border-input/50"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    size="lg"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full md:w-auto bg-primary/80 backdrop-blur-md border border-white/10 shadow-glow hover:scale-105 transition-all text-lg h-12 px-8"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Report"}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {showCropper && tempImageSrc && (
        <ImageCropper
          imageSrc={tempImageSrc}
          onCropComplete={(croppedBlob) => {
            const file = new File([croppedBlob], "cropped_image.jpg", { type: "image/jpeg" });
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(croppedBlob));
            setShowCropper(false);
            setTempImageSrc(null);
            toast.success("Image cropped and saved!");
          }}
          onCancel={() => {
            setShowCropper(false);
            setTempImageSrc(null);
            // If camera was source, user might want to retake, but for now just cancel
            // If file upload, they can re-upload
          }}
        />
      )}
    </div>
  );
};

export default Report;