import jsPDF from "jspdf";

export interface IssuePdfPayload {
  id: string;
  title: string;
  description: string;
  locationText: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  reporterEmail?: string | null;
  reporterName?: string | null;
  createdAt?: Date | null;
  imageUrl?: string | null; // base64 data URL, blob URL, or regular URL
}

// Convert blob URL or regular URL to base64 data URL
async function convertImageToDataUrl(imageUrl: string): Promise<string | null> {
  try {
    // If already a data URL, return as is
    if (imageUrl.startsWith("data:")) {
      return imageUrl;
    }

    // Fetch the image
    const response = await fetch(imageUrl);
    if (!response.ok) {
      console.error("Failed to fetch image:", response.statusText);
      return null;
    }

    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Error converting image to data URL:", error);
    return null;
  }
}

export async function generateIssuePDF(issue: IssuePdfPayload): Promise<Blob> {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 40;
  const pageWidth = 595.28; // A4 width in points
  const pageHeight = 841.89; // A4 height in points
  let y = margin;

  // Formal Header with Border
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(1);
  doc.rect(margin, margin, pageWidth - 2 * margin, 60);
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CIVIC ISSUE REPORT", pageWidth / 2, margin + 25, { align: "center" });
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const reportDate = issue.createdAt 
    ? issue.createdAt.toLocaleDateString("en-US", { 
        year: "numeric", 
        month: "long", 
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    : new Date().toLocaleDateString("en-US", { 
        year: "numeric", 
        month: "long", 
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
  doc.text(`Report Date: ${reportDate}`, pageWidth / 2, margin + 45, { align: "center" });
  
  y = margin + 80;

  // Issue ID Section
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text(`Report ID: ${issue.id}`, margin, y);
  y += 20;
  doc.setTextColor(0, 0, 0);

  // Horizontal line separator
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Title Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("ISSUE TITLE", margin, y);
  y += 18;
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  const titleLines = doc.splitTextToSize(safe(issue.title), pageWidth - 2 * margin);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 16 + 20;

  // Description Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("DETAILED DESCRIPTION", margin, y);
  y += 18;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  const descLines = doc.splitTextToSize(safe(issue.description), pageWidth - 2 * margin);
  doc.text(descLines, margin, y);
  y += descLines.length * 14 + 20;

  // Check if we need a new page before location
  if (y > pageHeight - 200) {
    doc.addPage();
    y = margin;
  }

  // Location Details Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("LOCATION DETAILS", margin, y);
  y += 18;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  
  const locationDetails: string[] = [];
  if (issue.locationText) {
    locationDetails.push(`Primary Location: ${safe(issue.locationText)}`);
  }
  if (issue.address) {
    locationDetails.push(`Street Address: ${safe(issue.address)}`);
  }
  const cityStateZip = formatCityStateZip(issue.city, issue.state, issue.zipCode);
  if (cityStateZip) {
    locationDetails.push(cityStateZip);
  }
  if (issue.landmark) {
    locationDetails.push(`Nearby Landmark: ${safe(issue.landmark)}`);
  }
  if (issue.latitude != null && issue.longitude != null) {
    locationDetails.push(`GPS Coordinates: ${issue.latitude.toFixed(6)}, ${issue.longitude.toFixed(6)}`);
  }

  if (locationDetails.length > 0) {
    const locLines = doc.splitTextToSize(locationDetails.join("\n"), pageWidth - 2 * margin);
    doc.text(locLines, margin, y);
    y += locLines.length * 14 + 20;
  } else {
    doc.text("Location information not provided.", margin, y);
    y += 20;
  }

  // Reporter Information Section
  if (issue.reporterName || issue.reporterEmail) {
    if (y > pageHeight - 100) {
      doc.addPage();
      y = margin;
    }
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("REPORTER INFORMATION", margin, y);
    y += 18;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    
    const reporterInfo: string[] = [];
    if (issue.reporterName) {
      reporterInfo.push(`Name: ${safe(issue.reporterName)}`);
    }
    if (issue.reporterEmail) {
      reporterInfo.push(`Email: ${safe(issue.reporterEmail)}`);
    }
    
    if (reporterInfo.length > 0) {
      doc.text(reporterInfo.join("\n"), margin, y);
      y += reporterInfo.length * 14 + 20;
    }
  }

  // Image Section - Always try to include if available
  if (issue.imageUrl) {
    try {
      // Convert to data URL if needed
      const imageDataUrl = await convertImageToDataUrl(issue.imageUrl);
      
      if (imageDataUrl) {
        // Check if we need a new page
        if (y > pageHeight - 250) {
          doc.addPage();
          y = margin;
        }

        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("PHOTO EVIDENCE", margin, y);
        y += 20;

        const maxWidth = pageWidth - 2 * margin - 20;
        const maxHeight = 300;
        const dims = await getImageDimensions(imageDataUrl);
        const scale = Math.min(maxWidth / dims.width, maxHeight / dims.height, 1);
        const w = Math.round(dims.width * scale);
        const h = Math.round(dims.height * scale);

        // Center the image
        const imageX = (pageWidth - w) / 2;
        
        // Add border around image
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(1);
        doc.rect(imageX - 5, y - 5, w + 10, h + 10);
        
        // Determine image format
        const imageFormat = imageDataUrl.includes("data:image/png") ? "PNG" : "JPEG";
        doc.addImage(imageDataUrl, imageFormat, imageX, y, w, h);
        y += h + 30;
      }
    } catch (e) {
      console.error("Error adding image to PDF:", e);
      // Add a note that image could not be included
      if (y > pageHeight - 50) {
        doc.addPage();
        y = margin;
      }
      doc.setFontSize(10);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(150, 150, 150);
      doc.text("Note: Photo evidence was provided but could not be included in this document.", margin, y);
      doc.setTextColor(0, 0, 0);
    }
  }

  // Footer on each page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${totalPages} | Report ID: ${issue.id}`,
      pageWidth / 2,
      pageHeight - 20,
      { align: "center" }
    );
    doc.setTextColor(0, 0, 0);
  }

  const blob = doc.output("blob");
  return blob;
}

function safe(v?: string | null) {
  return (v ?? "").toString();
}

function formatCityStateZip(city?: string | null, state?: string | null, zip?: string | null) {
  const parts = [city, state].filter(Boolean).join(", ");
  return parts || zip ? `City/State/ZIP: ${[parts, zip].filter(Boolean).join(" ")}` : "";
}

async function getImageDimensions(dataUrl: string): Promise<{ width: number; height: number }>{
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = reject;
    img.src = dataUrl;
  });
}