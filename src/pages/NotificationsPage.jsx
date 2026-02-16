import React, { useState, useCallback } from "react";
import NotificationList from "../components/Notification/NotificationList";
import FollowRequests from "../components/Follow/FollowRequests";
import PullToRefresh from "../components/Common/PullToRefresh";

const styles = {
  page: {
    maxWidth: 600,
    margin: "0 auto",
    padding: "8px 16px 20px",
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 20,
    color: "#262626",
  },
};

export default function NotificationsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = useCallback(async () => {
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div style={styles.page}>
        <h1 style={styles.title}>Notifications</h1>
        <FollowRequests key={`fr-${refreshKey}`} />
        <div style={{ marginTop: 24 }}>
          <NotificationList key={`nl-${refreshKey}`} />
        </div>
      </div>
    </PullToRefresh>
  );
}
