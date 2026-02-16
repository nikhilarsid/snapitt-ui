import React from "react";
import NotificationList from "../components/Notification/NotificationList";
import FollowRequests from "../components/Follow/FollowRequests";

const styles = {
  page: {
    maxWidth: 600,
    margin: "0 auto",
    padding: "20px 16px",
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 20,
    color: "#262626",
  },
};

export default function NotificationsPage() {
  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Notifications</h1>
      <FollowRequests />
      <div style={{ marginTop: 24 }}>
        <NotificationList />
      </div>
    </div>
  );
}
