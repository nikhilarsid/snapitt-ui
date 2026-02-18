import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../Common/Avatar";
import Icon from "../Common/Icon";
import FollowButton from "../Follow/FollowButton";
import FollowersList from "../Follow/FollowersList";
import EditProfile from "./EditProfile";
import CreateStory from "../Story/CreateStory";
import StoryViewer from "../Story/StoryViewer";

const styles = {
  container: {
    padding: "12px 16px 0",
    maxWidth: 935,
    margin: "0 auto",
  },
  /* ── Desktop ── */
  header: {
    display: "flex",
    gap: 40,
    alignItems: "flex-start",
    marginBottom: 32,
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
    background: "none",
    border: "none",
    padding: 0,
    color: "#262626",
  },
  statClickable: {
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
    maxWidth: 420,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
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
  /* ── Mobile ── */
  mobileTopRow: {
    display: "flex",
    alignItems: "center",
    gap: 20,
    marginBottom: 12,
  },
  mobileAvatarSection: {
    flexShrink: 0,
  },
  mobileRight: {
    flex: 1,
    minWidth: 0,
  },
  mobileUsernameRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  mobileUsername: {
    fontSize: 20,
    fontWeight: 400,
    color: "#262626",
  },
  mobileStatsRow: {
    display: "flex",
    justifyContent: "space-around",
    textAlign: "center",
  },
  mobileStat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    fontSize: 14,
    background: "none",
    border: "none",
    padding: 0,
    color: "#262626",
  },
  mobileStatClickable: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    fontSize: 14,
    cursor: "pointer",
    background: "none",
    border: "none",
    padding: 0,
    color: "#262626",
  },
  mobileStatNum: {
    fontWeight: 600,
    fontSize: 17,
  },
  mobileBioSection: {
    fontSize: 14,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    marginBottom: 14,
  },
  mobileEditBtn: {
    width: "100%",
    padding: "7px 0",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    border: "1px solid #dbdbdb",
    background: "#efefef",
    color: "#262626",
    marginBottom: 4,
  },
};

export default function ProfileHeader({
  profile,
  isOwnProfile,
  onProfileUpdate,
}) {
  const { user } = useAuth();
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [showStoryViewer, setShowStoryViewer] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);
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

  const bioContent = profile.bio ? (
    <div>
      {!bioExpanded && profile.bio.length > 150 ? (
        <>
          {profile.bio.slice(0, 150).trimEnd()}…{" "}
          <button
            onClick={() => setBioExpanded(true)}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              color: "#8e8e8e",
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            more
          </button>
        </>
      ) : (
        <span>{profile.bio}</span>
      )}
    </div>
  ) : null;

  const avatarEl = (
    <Avatar
      src={profile.avatarUrl}
      alt={profile.username}
      size={isMobile ? 77 : 150}
      hasStory={profile.hasStory}
      storySeen={profile.storySeenByViewer}
      isOwnStory={isOwnProfile}
      onClick={() => {
        if (profile.hasStory) {
          setShowStoryViewer(true);
        } else if (isOwnProfile) {
          setShowCreateStory(true);
        }
      }}
    />
  );

  return (
    <>
      <div style={styles.container}>
        {isMobile ? (
          /* ─── Mobile Layout (Instagram-style) ─── */
          <div style={{ marginBottom: 16 }}>
            {/* Row 1: Avatar + Username/button + Stats */}
            <div style={styles.mobileTopRow}>
              <div style={styles.mobileAvatarSection}>{avatarEl}</div>
              <div style={styles.mobileRight}>
                <div style={styles.mobileUsernameRow}>
                  <h2 style={styles.mobileUsername}>{profile.username}</h2>
                </div>
                <div style={styles.mobileStatsRow}>
                  <div style={styles.mobileStat}>
                    <span style={styles.mobileStatNum}>
                      {profile.postCount || 0}
                    </span>
                    posts
                  </div>
                  <button
                    style={styles.mobileStatClickable}
                    onClick={() => setShowFollowers(true)}
                  >
                    <span style={styles.mobileStatNum}>{followersCount}</span>
                    followers
                  </button>
                  <button
                    style={styles.mobileStatClickable}
                    onClick={() => setShowFollowing(true)}
                  >
                    <span style={styles.mobileStatNum}>{followingCount}</span>
                    following
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Name + Bio */}
            <div style={styles.mobileBioSection}>
              {profile.name && <div style={styles.name}>{profile.name}</div>}
              {bioContent}
            </div>

            {/* Row 3: Full-width action button */}
            {isOwnProfile ? (
              <button
                style={styles.mobileEditBtn}
                onClick={() => setShowEdit(true)}
              >
                Edit profile
              </button>
            ) : (
              <div style={{ width: "100%" }}>
                <FollowButton
                  username={profile.username}
                  isFollowing={profile.isFollowing}
                  initialStatus={profile.followStatus}
                  fullWidth
                  onFollowChange={(following) => {
                    setFollowersCount((c) =>
                      following ? c + 1 : Math.max(0, c - 1),
                    );
                  }}
                />
              </div>
            )}
          </div>
        ) : (
          /* ─── Desktop Layout ─── */
          <div style={styles.header}>
            <div style={styles.avatarSection}>{avatarEl}</div>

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
                    initialStatus={profile.followStatus}
                    onFollowChange={(following) => {
                      setFollowersCount((c) =>
                        following ? c + 1 : Math.max(0, c - 1),
                      );
                    }}
                  />
                )}
              </div>

              <div style={styles.statsRow}>
                <span style={styles.stat}>
                  <span style={styles.statNum}>{profile.postCount || 0}</span>{" "}
                  posts
                </span>
                <button
                  style={styles.statClickable}
                  onClick={() => setShowFollowers(true)}
                >
                  <span style={styles.statNum}>{followersCount}</span> followers
                </button>
                <button
                  style={styles.statClickable}
                  onClick={() => setShowFollowing(true)}
                >
                  <span style={styles.statNum}>{followingCount}</span> following
                </button>
              </div>

              <div style={styles.bio}>
                {profile.name && <div style={styles.name}>{profile.name}</div>}
                {bioContent}
              </div>
            </div>
          </div>
        )}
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

      {showCreateStory && (
        <CreateStory onClose={() => setShowCreateStory(false)} />
      )}

      {showStoryViewer && (
        <StoryViewer
          username={profile.username}
          onClose={() => setShowStoryViewer(false)}
        />
      )}
    </>
  );
}
