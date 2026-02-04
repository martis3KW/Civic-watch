import { Issue } from '@/integrations/firebase/types';

interface ReportData {
    issue: Issue;
    userName: string;
    userEmail?: string;
    userContact?: string;
}

export const generateFormalReport = (data: ReportData): string => {
    const { issue, userName, userEmail, userContact } = data;

    // Calculate duration if createdAt exists
    let duration = 'recent';
    if (issue.createdAt) {
        const issueDate = issue.createdAt.toDate ? issue.createdAt.toDate() : new Date(issue.createdAt);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - issueDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff === 0) duration = 'today';
        else if (daysDiff === 1) duration = '1 day';
        else if (daysDiff < 7) duration = `${daysDiff} days`;
        else if (daysDiff < 30) duration = `${Math.floor(daysDiff / 7)} weeks`;
        else duration = `${Math.floor(daysDiff / 30)} months`;
    }

    // Map category to formal description
    const categoryDescriptions: Record<string, string> = {
        'Road Damage': 'road damage',
        'Streetlight': 'streetlight malfunction',
        'Drainage': 'drainage issue',
        'Waste Management': 'waste management concern',
        'Water Supply': 'water supply issue',
        'Traffic': 'traffic management concern',
        'Other': 'civic infrastructure issue'
    };

    const categoryDesc = categoryDescriptions[issue.category || 'Other'] || 'civic infrastructure issue';

    // Build the formal report
    const report = `Subject: Urgent Report: ${issue.category || 'Infrastructure Issue'} at ${issue.location || issue.address || 'Reported Location'}

To Whom It May Concern,

I am writing to formally report a case of ${categoryDesc} observed at ${issue.address || issue.location || 'the reported location'}.

${issue.description}

This issue has been present for approximately ${duration} and poses a significant safety risk to pedestrians, two-wheelers, and vehicles in the area. The situation appears to be worsening and requires immediate attention from the concerned authorities.

The problem is causing potential traffic congestion, risk of accidents, and inconvenience to daily commuters and nearby residents. The location is easily accessible, allowing for prompt inspection and repair by the maintenance team.

I kindly request the concerned department to inspect the site and take necessary corrective action at the earliest in the interest of public safety and community welfare.

Thank you for your attention and continued efforts in maintaining our community infrastructure.

Sincerely,
${userName}
${userEmail ? `Email: ${userEmail}` : ''}
${userContact ? `Contact: ${userContact}` : ''}

Report Generated: ${new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    })}

Issue Reference ID: ${issue.id || 'N/A'}
${issue.latitude && issue.longitude ? `Coordinates: ${issue.latitude}, ${issue.longitude}` : ''}
`;

    return report;
};

export const downloadReport = (data: ReportData): void => {
    const report = generateFormalReport(data);

    // Create blob and download
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Civic_Issue_Report_${issue.id || Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
