/**
 * Admin Setup Utilities
 * 
 * This file contains utilities to help set up admin access.
 * For development/testing, you can manually set admin roles in Firestore.
 */

import { doc, setDoc, getDoc, serverTimestamp, collection, addDoc, Timestamp } from "firebase/firestore";
import { db, auth } from "@/integrations/firebase/config";

// Expose helper function to window for browser console access (development only)
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as any).setCurrentUserAsAdmin = async () => {
    try {
      await setCurrentUserAsAdmin();
      console.log('✅ Successfully set current user as admin!');
      console.log('Refresh the page and navigate to /admin/dashboard');
      alert('You are now an admin! Refresh the page and go to /admin/dashboard');
    } catch (error) {
      console.error('❌ Error:', error);
      alert('Error setting admin role. Check console for details.');
    }
  };

  (window as any).createDemoInProgressIssues = async () => {
    try {
      await createDemoInProgressIssues();
      console.log('✅ Successfully created demo in-progress issues!');
      alert('Demo in-progress issues created! Refresh the page to see them.');
    } catch (error) {
      console.error('❌ Error:', error);
      alert('Error creating demo issues. Check console for details.');
    }
  };

  (window as any).createDemoResolvedIssues = async () => {
    try {
      await createDemoResolvedIssues();
      console.log('✅ Successfully created demo resolved issues!');
      alert('Demo resolved issues created! Refresh the page to see them.');
    } catch (error) {
      console.error('❌ Error:', error);
      alert('Error creating demo issues. Check console for details.');
    }
  };

  (window as any).checkIssues = async () => {
    try {
      const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
      const issuesQuery = query(collection(db, "issues"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(issuesQuery);
      const allIssues = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as any[];
      
      console.log(`📊 Total issues: ${allIssues.length}`);
      console.table(allIssues.map((issue: any) => ({
        id: issue.id,
        title: issue.title || 'N/A',
        status: issue.status || 'N/A',
        category: issue.category || 'N/A',
        location: issue.locationText || 'N/A'
      })));
      
      const statusCounts = allIssues.reduce((acc: any, issue: any) => {
        acc[issue.status || 'unknown'] = (acc[issue.status || 'unknown'] || 0) + 1;
        return acc;
      }, {});
      console.log('📈 Status breakdown:', statusCounts);
      
      return allIssues;
    } catch (error) {
      console.error('❌ Error checking issues:', error);
      throw error;
    }
  };
  
  console.log('%c🔧 Admin Helper Available', 'color: green; font-weight: bold;');
  console.log('Run: window.setCurrentUserAsAdmin() to set yourself as admin');
  console.log('Run: window.createDemoInProgressIssues() to create demo in-progress issues');
  console.log('Run: window.createDemoResolvedIssues() to create demo resolved issues');
  console.log('Run: window.checkIssues() to see all existing issues');
}

/**
 * Manually set a user as admin (for development/testing only)
 * This bypasses the admin code requirement
 */
export async function setUserAsAdmin(userId: string): Promise<void> {
  try {
    // Set role in userRoles collection
    await setDoc(
      doc(db, "userRoles", userId),
      {
        userId,
        role: "admin",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Also update profile role
    const profileRef = doc(db, "profiles", userId);
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      await setDoc(
        profileRef,
        {
          role: "admin",
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }

    console.log(`User ${userId} has been set as admin`);
  } catch (error) {
    console.error("Error setting user as admin:", error);
    throw error;
  }
}

/**
 * Set current logged-in user as admin
 */
export async function setCurrentUserAsAdmin(): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No user is currently logged in");
  }
  return setUserAsAdmin(user.uid);
}

/**
 * Check if a user is admin
 */
export async function checkIfAdmin(userId: string): Promise<boolean> {
  try {
    const roleSnap = await getDoc(doc(db, "userRoles", userId));
    if (roleSnap.exists()) {
      return roleSnap.data().role === "admin";
    }
    return false;
  } catch (error) {
    console.error("Error checking admin status:", error);
    return false;
  }
}

/**
 * Create demo issues with in_progress status (for development/testing)
 */
export async function createDemoInProgressIssues(): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  const isAdmin = await checkIfAdmin(user.uid);
  if (!isAdmin) {
    throw new Error("You must be an admin to create demo issues");
  }

  const demoIssues = [
    {
      title: "Pothole Repair on Main Street",
      description: "Large pothole has formed on Main Street near the intersection with Oak Avenue. It's causing traffic issues and potential vehicle damage. Needs immediate attention.",
      locationText: "Main Street & Oak Avenue",
      category: "Road Maintenance",
      status: "in_progress" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)), // 2 days ago
      updatedAt: Timestamp.now(),
    },
    {
      title: "Street Light Outage on Park Boulevard",
      description: "Multiple street lights are not working on Park Boulevard between 5th and 8th Street. This creates safety concerns for pedestrians and drivers, especially at night.",
      locationText: "Park Boulevard, 5th-8th Street",
      category: "Public Safety",
      status: "in_progress" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)), // 5 days ago
      updatedAt: Timestamp.now(),
    },
    {
      title: "Garbage Collection Delay in Downtown Area",
      description: "Residents in the downtown area have reported that garbage collection has been delayed for the past week. Trash is accumulating and causing odor issues.",
      locationText: "Downtown District",
      category: "Waste Management",
      status: "in_progress" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)), // 3 days ago
      updatedAt: Timestamp.now(),
    },
    {
      title: "Broken Playground Equipment at Riverside Park",
      description: "The swing set at Riverside Park has broken chains and the slide has a crack. This poses a safety risk to children using the playground.",
      locationText: "Riverside Park",
      category: "Parks & Recreation",
      status: "in_progress" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)), // 7 days ago
      updatedAt: Timestamp.now(),
    },
    {
      title: "Water Leak on Elm Street",
      description: "There's a water leak coming from a broken pipe near the intersection of Elm Street and Maple Drive. Water is pooling on the sidewalk and street.",
      locationText: "Elm Street & Maple Drive",
      category: "Water & Utilities",
      status: "in_progress" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)), // 1 day ago
      updatedAt: Timestamp.now(),
    },
  ];

  try {
    let createdCount = 0;
    for (const issue of demoIssues) {
      try {
        // Create issue as admin (can set status directly to in_progress)
        await addDoc(collection(db, "issues"), issue);
        console.log(`✅ Created demo issue: ${issue.title}`);
        createdCount++;
      } catch (issueError: any) {
        console.error(`❌ Failed to create "${issue.title}":`, issueError);
        // Continue with other issues even if one fails
      }
    }
    if (createdCount > 0) {
      console.log(`✅ Successfully created ${createdCount}/${demoIssues.length} demo in-progress issues`);
    } else {
      throw new Error("Failed to create any demo issues. Check console for details.");
    }
  } catch (error) {
    console.error("Error creating demo issues:", error);
    throw error;
  }
}

/**
 * Create demo issues with resolved status (for development/testing)
 */
export async function createDemoResolvedIssues(): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  const isAdmin = await checkIfAdmin(user.uid);
  if (!isAdmin) {
    throw new Error("You must be an admin to create demo issues");
  }

  const demoIssues = [
    {
      title: "Sidewalk Repair on 3rd Avenue",
      description: "Cracked and uneven sidewalk tiles on 3rd Avenue between Main and Elm Street were causing tripping hazards for pedestrians. Repair work has been completed successfully.",
      locationText: "3rd Avenue, Main to Elm Street",
      category: "Infrastructure",
      status: "resolved" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)), // 30 days ago
      updatedAt: Timestamp.fromDate(new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)), // Resolved 5 days ago
    },
    {
      title: "Traffic Sign Replacement on Highway 101",
      description: "Missing stop sign at the intersection of Highway 101 and County Road 5 has been replaced. The sign was damaged in a recent storm and posed a safety risk.",
      locationText: "Highway 101 & County Road 5",
      category: "Traffic Safety",
      status: "resolved" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 25 * 24 * 60 * 60 * 1000)), // 25 days ago
      updatedAt: Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)), // Resolved 3 days ago
    },
    {
      title: "Drainage System Cleaning in Oakwood Neighborhood",
      description: "Clogged storm drains in the Oakwood neighborhood were causing flooding during heavy rains. All drains have been cleaned and are now functioning properly.",
      locationText: "Oakwood Neighborhood",
      category: "Water & Utilities",
      status: "resolved" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)), // 20 days ago
      updatedAt: Timestamp.fromDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)), // Resolved 7 days ago
    },
    {
      title: "Graffiti Removal from Community Center",
      description: "Vandalism and graffiti on the exterior walls of the Community Center have been removed. The building has been repainted and restored to its original appearance.",
      locationText: "Community Center, 123 Civic Way",
      category: "Public Property",
      status: "resolved" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)), // 15 days ago
      updatedAt: Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)), // Resolved 2 days ago
    },
    {
      title: "Tree Trimming on Maple Drive",
      description: "Overgrown tree branches were obstructing street lights and creating visibility issues for drivers. Professional tree trimming has been completed, improving visibility and safety.",
      locationText: "Maple Drive",
      category: "Parks & Recreation",
      status: "resolved" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 18 * 24 * 60 * 60 * 1000)), // 18 days ago
      updatedAt: Timestamp.fromDate(new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)), // Resolved 4 days ago
    },
    {
      title: "Crosswalk Repainting at School Zone",
      description: "Faded crosswalk markings near Lincoln Elementary School were repainted to improve pedestrian safety. The bright new markings are now clearly visible to drivers.",
      locationText: "Lincoln Elementary School Zone",
      category: "Traffic Safety",
      status: "resolved" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 22 * 24 * 60 * 60 * 1000)), // 22 days ago
      updatedAt: Timestamp.fromDate(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)), // Resolved 6 days ago
    },
    {
      title: "Bench Installation at Central Park",
      description: "New park benches have been installed at Central Park to provide seating for visitors. The benches are ADA-compliant and strategically placed near walking paths.",
      locationText: "Central Park",
      category: "Parks & Recreation",
      status: "resolved" as const,
      reporterId: user.uid,
      assignedDepartmentId: null,
      verificationStatus: "verified" as const,
      verified: true,
      createdAt: Timestamp.fromDate(new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)), // 28 days ago
      updatedAt: Timestamp.fromDate(new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)), // Resolved 10 days ago
    },
  ];

  try {
    let createdCount = 0;
    for (const issue of demoIssues) {
      try {
        // Create issue as admin (can set status directly to resolved)
        await addDoc(collection(db, "issues"), issue);
        console.log(`✅ Created demo resolved issue: ${issue.title}`);
        createdCount++;
      } catch (issueError: any) {
        console.error(`❌ Failed to create "${issue.title}":`, issueError);
        // Continue with other issues even if one fails
      }
    }
    if (createdCount > 0) {
      console.log(`✅ Successfully created ${createdCount}/${demoIssues.length} demo resolved issues`);
    } else {
      throw new Error("Failed to create any demo issues. Check console for details.");
    }
  } catch (error) {
    console.error("Error creating demo resolved issues:", error);
    throw error;
  }
}

