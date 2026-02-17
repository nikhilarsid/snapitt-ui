import React, { useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { profileApi } from "../api/profile";
import Avatar from "../components/Common/Avatar";
import FollowButton from "../components/Follow/FollowButton";
import Loader from "../components/Common/Loader";
import Icon from "../components/Common/Icon";
import { useAuth } from "../context/AuthContext";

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
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "#efefef",
    borderRadius: 12,
    padding: "12px 16px",
    marginBottom: 20,
    transition: "box-shadow 0.2s",
  },
  input: {
    flex: 1,
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 15,
    color: "#262626",
  },
  result: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 0",
    borderBottom: "1px solid #f5f5f5",
  },
  resultInfo: {
    flex: 1,
    minWidth: 0,
  },
  resultName: {
    fontWeight: 600,
    fontSize: 14,
    color: "#262626",
    display: "block",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    textDecoration: "none",
  },
  resultBio: {
    fontSize: 13,
    color: "#8e8e8e",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  resultMeta: {
    fontSize: 12,
    color: "#a0a0a0",
    marginTop: 2,
  },
  empty: {
    textAlign: "center",
    color: "#8e8e8e",
    padding: 40,
    fontSize: 14,
  },
  hint: {
    textAlign: "center",
    color: "#8e8e8e",
    padding: 40,
    fontSize: 14,
  },
  error: {
    color: "#ed4956",
    fontSize: 13,
    textAlign: "center",
    padding: 12,
  },
  clearBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#8e8e8e",
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    padding: 0,
  },
  resultCount: {
    fontSize: 13,
    color: "#8e8e8e",
    marginBottom: 8,
  },
};

export default function SearchPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleSearch = useCallback(
    async (searchQuery) => {
      const trimmed = (searchQuery || query).trim();
      if (!trimmed || trimmed.length < 2) return;
      setLoading(true);
      setError("");
      setSearched(true);
      try {
        const res = await profileApi.searchProfiles(trimmed);
        // Backend returns a plain array of SearchResultDTO
        if (Array.isArray(res)) {
          setResults(res);
        } else if (res?.data && Array.isArray(res.data)) {
          setResults(res.data);
        } else {
          setResults([]);
        }
      } catch (err) {
        // If search endpoint fails, try single profile lookup as fallback
        try {
          const profile = await profileApi.getPublicProfile(trimmed);
          setResults(profile ? [profile] : []);
        } catch {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    },
    [query],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim().length >= 2) {
        handleSearch(query);
      } else {
        setResults([]);
        setSearched(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Search</h1>
      <div style={styles.searchBox}>
        <Icon name="search" size={18} style={{ color: "#8e8e8e" }} />
        <input
          style={styles.input}
          placeholder="Search by name or username..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          autoFocus
        />
        {query && (
          <button
            style={styles.clearBtn}
            onClick={() => {
              setQuery("");
              setResults([]);
              setSearched(false);
            }}
          >
            ✕
          </button>
        )}
      </div>

      {loading ? (
        <Loader size={24} />
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : results.length > 0 ? (
        <>
          <p style={styles.resultCount}>
            {results.length} result{results.length !== 1 ? "s" : ""} found
          </p>
          {results.map((profile, i) => (
            <div key={profile.username || i} style={styles.result}>
              <Link to={`/profile/${profile.username}`}>
                <Avatar
                  src={profile.avatarUrl}
                  alt={profile.username}
                  size={48}
                />
              </Link>
              <div style={styles.resultInfo}>
                <Link
                  to={`/profile/${profile.username}`}
                  style={styles.resultName}
                >
                  {profile.username}
                </Link>
                {profile.name && (
                  <div style={styles.resultBio}>{profile.name}</div>
                )}
                <div style={styles.resultMeta}>
                  {profile.followersCount != null &&
                    `${profile.followersCount} followers`}
                  {profile.followingCount != null &&
                    ` · ${profile.followingCount} following`}
                </div>
              </div>
              {profile.username !== user?.username && (
                <FollowButton
                  username={profile.username}
                  isFollowing={profile.isFollowing}
                  initialStatus={profile.viewerFollowStatus}
                />
              )}
            </div>
          ))}
        </>
      ) : searched ? (
        <p style={styles.empty}>No users found matching "{query}"</p>
      ) : (
        <p style={styles.hint}>Search for people by name or username</p>
      )}
    </div>
  );
}
