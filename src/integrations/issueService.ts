
export interface IssueData {
  title: string;
  description: string;
  location: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  landmark?: string;
  latitude?: number | null;
  longitude?: number | null;
  reporterId: string;
  reporterName?: string;
  reporterEmail?: string;
  imageFile?: File | null;
  category?: string;
  status?: "pending" | "in_progress" | "resolved" | "closed";
  assignedDepartmentId?: string | null;
  verificationStatus?: "pending" | "verified" | "rejected";
  verified?: boolean;
  adminNotes?: string | null;
}

const API_URL = 'http://localhost:5000/api';

export async function createIssue(issue: IssueData): Promise<{ id: string; imageUrl: string | null; }> {
  try {
    const formData = new FormData();
    formData.append('title', issue.title);
    formData.append('description', issue.description);
    formData.append('category', issue.category || 'General');
    formData.append('location', issue.location);
    if (issue.latitude) formData.append('latitude', issue.latitude.toString());
    if (issue.longitude) formData.append('longitude', issue.longitude.toString());
    if (issue.address) formData.append('address', issue.address);
    if (issue.reporterName) formData.append('reporterName', issue.reporterName);
    if (issue.reporterEmail) formData.append('reporterEmail', issue.reporterEmail);

    if (issue.imageFile) {
      formData.append('image', issue.imageFile);
    }

    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};
    if (token) {
      // Include auth header if user is logged in
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/issues`, {
      method: 'POST',
      headers,
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create issue');
    }

    const data = await response.json();
    return { id: data.id.toString(), imageUrl: null }; // Image URL handling can be refined if needed
  } catch (error) {
    console.error('Error creating issue:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to create issue');
  }
}

export const processIssueImage = async (file: File): Promise<string> => {
  // This might not be needed for local upload but keeping for compatibility if utilized elsewhere
  return "placeholder";
};

