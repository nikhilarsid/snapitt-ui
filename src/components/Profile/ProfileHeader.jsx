import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../Common/Avatar";
import Icon from "../Common/Icon";
import FollowButton from "../Follow/FollowButton";
import FollowersList from "../Follow/FollowersList";
import EditProfile from "./EditProfile";

const styles = {
  container: {
    padding: "24px 16px",
    maxWidth: 935,
    margin: "0 auto",
  },
  header: {
    display: "flex",
    gap: 40,
    alignItems: "flex-start",
    marginBottom: 32,
  },
  headerMobile: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    alignItems: "center",
    marginBottom: 24,
    textAlign: "center",
  },
  avatarSection: {
    flexShrink: 0,
  },
  infoSection: {
    flex: 1,
    minWidth: 0,
  },
  topRow: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  username: {
    fontSize: 20,
    fontWeight: 400,
    color: "#262626",
  },
  statsRow: {
    display: "flex",
    gap: 32,
    marginBottom: 16,
  },
  stat: {
    fontSize: 16,
    cursor: "pointer",
    background: "none",
    border: "none",
    padding: 0,
    color: "#262626",
  },
  statNum: {
    fontWeight: 600,
  },
  bio: {
    fontSize: 14,
    lineHeight: 1.6,
  },
  name: {
    fontWeight: 600,
    fontSize: 14,
    marginBottom: 2,
  },
  editBtn: {
    padding: "7px 20px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    border: "1px solid #dbdbdb",
    background: "#efefef",
    color: "#262626",
  },
};

export default function ProfileHeader({
  profile,
  isOwnProfile,
  onProfileUpdate,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [width, setWidth] = useState(window.innerWidth);

  React.useEffect(() => {
    const h = () => setWidth(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  const isMobile = width < 768;

  const [followersCount, setFollowersCount] = useState(
    profile.followersCount || 0,
  );
  const [followingCount, setFollowingCount] = useState(
    profile.followingCount || 0,
  );

  React.useEffect(() => {
    setFollowersCount(profile.followersCount || 0);
    setFollowingCount(profile.followingCount || 0);
  }, [profile]);

  return (
    <>
      <div style={styles.container}>
        <div style={isMobile ? styles.headerMobile : styles.header}>
          <div style={styles.avatarSection}>
            <Avatar
              src={profile.avatarUrl}
              alt={profile.username}
              size={isMobile ? 80 : 150}
              hasStory={profile.hasStory}
              storySeen={profile.storySeenByViewer}
              isOwnStory={isOwnProfile}
              onClick={() => {
                if (profile.hasStory) {
                  navigate(`/stories/${profile.username}`);
                }
              }}
            />
          </div>

          <div style={styles.infoSection}>
            <div style={styles.topRow}>
              <h2 style={styles.username}>{profile.username}</h2>
              {isOwnProfile ? (
                <button
                  style={styles.editBtn}
                  onClick={() => setShowEdit(true)}
                >
                  Edit profile
                </button>
              ) : (
                <FollowButton
                  username={profile.username}
                  isFollowing={profile.isFollowing}
                  onFollowChange={(following) => {
                    setFollowersCount((c) =>
                      following ? c + 1 : Math.max(0, c - 1),
                    );
                  }}
                />
              )}
            </div>

            <div style={styles.statsRow}>
              <button style={styles.stat}>
                <span style={styles.statNum}>{profile.postCount || 0}</span>{" "}
                posts
              </button>
              <button
                style={styles.stat}
                onClick={() => setShowFollowers(true)}
              >
                <span style={styles.statNum}>{followersCount}</span> followers
              </button>
              <button
                style={styles.stat}
                onClick={() => setShowFollowing(true)}
              >
                <span style={styles.statNum}>{followingCount}</span> following
              </button>
            </div>

            <div style={styles.bio}>
              {profile.name && <div style={styles.name}>{profile.name}</div>}
              {profile.bio && <div>{profile.bio}</div>}
            </div>
          </div>
        </div>
      </div>

      <FollowersList
        isOpen={showFollowers}
        onClose={() => setShowFollowers(false)}
        username={profile.username}
        type="followers"
      />
      <FollowersList
        isOpen={showFollowing}
        onClose={() => setShowFollowing(false)}
        username={profile.username}
        type="following"
      />

      {showEdit && (
        <EditProfile
          profile={profile}
          onClose={() => setShowEdit(false)}
          onUpdate={(updatedProfile) => {
            onProfileUpdate?.(updatedProfile);
            setShowEdit(false);
          }}
        />
      )}
    </>
  );
}
