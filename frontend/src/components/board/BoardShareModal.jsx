import React, { useState } from 'react';
import {
  X,
  UserPlus,
  Shield,
  Trash2,
  Copy,
  Check,
  Crown,
  Users,
} from 'lucide-react';
import { useBoard } from '../../context/BoardContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { apiClient } from '../../api/client.js';

export function BoardShareModal({ onClose }) {
  const { board, members, isOwner, canEdit, fetchBoard } = useBoard();
  const toast = useToast();

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('EDITOR');
  const [isInviting, setIsInviting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setIsInviting(true);
    try {
      const res = await apiClient.post(`/members/board/${board.id}/invite`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });

      toast.success('Collaborator Invited!', res.data.message);
      setInviteEmail('');
      await fetchBoard(true);
    } catch (error) {
      toast.error('Invite Error', error.response?.data?.message || 'Failed to invite user.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await apiClient.patch(`/members/board/${board.id}/member/${memberId}`, {
        role: newRole,
      });
      toast.success('Role Updated', `Member role changed to ${newRole}`);
      await fetchBoard(true);
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to update member role.');
    }
  };

  const handleRemoveMember = async (memberId, memberName) => {
    if (window.confirm(`Are you sure you want to remove ${memberName} from this board?`)) {
      try {
        await apiClient.delete(`/members/board/${board.id}/member/${memberId}`);
        toast.info('Member Removed', `${memberName} was removed.`);
        await fetchBoard(true);
      } catch (error) {
        toast.error('Error', error.response?.data?.message || 'Failed to remove member.');
      }
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    toast.success('Copied!', 'Board URL copied to clipboard.');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        className="animate-pop-in"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
              }}
            >
              <Users size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Board Collaborators</h2>
              <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                Manage team permissions & invitations
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Invite Input (if canEdit) */}
          {canEdit && (
            <form onSubmit={handleInvite}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                }}
              >
                Invite by Email
              </label>

              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="email"
                  required
                  placeholder="collaborator@scrapboard.io"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  style={{
                    flex: 1,
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '9px 12px',
                    color: 'var(--text-primary)',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--primary)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border-subtle)')}
                />

                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '9px 10px',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="EDITOR">Editor</option>
                  <option value="VIEWER">Viewer</option>
                </select>

                <button
                  type="submit"
                  disabled={isInviting || !inviteEmail.trim()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: 'var(--primary)',
                    border: 'none',
                    color: '#fff',
                    padding: '9px 16px',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: isInviting ? 'not-allowed' : 'pointer',
                    opacity: isInviting ? 0.7 : 1,
                  }}
                >
                  <UserPlus size={15} />
                  {isInviting ? 'Inviting...' : 'Invite'}
                </button>
              </div>
            </form>
          )}

          {/* Members List */}
          <div>
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '10px',
              }}
            >
              Collaborators ({members.length})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {members.map((m) => {
                const user = m.user;
                const isMemberOwner = m.role === 'OWNER';

                return (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      padding: '10px 14px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img
                        src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`}
                        alt={user.name}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '2px solid rgba(255, 255, 255, 0.1)',
                        }}
                      />
                      <div>
                        <div
                          style={{
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          {user.name}
                          {isMemberOwner && (
                            <span title="Board Owner" style={{ color: '#f59e0b', display: 'flex' }}>
                              <Crown size={14} />
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {user.email}
                        </div>
                      </div>
                    </div>

                    {/* Role & Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {isMemberOwner ? (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: '#f59e0b',
                            backgroundColor: 'rgba(245, 158, 11, 0.12)',
                            border: '1px solid rgba(245, 158, 11, 0.3)',
                            padding: '3px 8px',
                            borderRadius: '4px',
                          }}
                        >
                          Owner
                        </span>
                      ) : isOwner ? (
                        <select
                          value={m.role}
                          onChange={(e) => handleRoleChange(m.id, e.target.value)}
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            color: 'var(--text-primary)',
                            fontSize: '0.775rem',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="EDITOR">Editor</option>
                          <option value="VIEWER">Viewer</option>
                        </select>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            backgroundColor: 'rgba(255, 255, 255, 0.06)',
                            padding: '3px 8px',
                            borderRadius: '4px',
                          }}
                        >
                          {m.role}
                        </span>
                      )}

                      {/* Remove Button for Owner */}
                      {isOwner && !isMemberOwner && (
                        <button
                          onClick={() => handleRemoveMember(m.id, user.name)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                          }}
                          title="Remove collaborator"
                        >
                          <Trash2 size={15} color="#fb7185" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button
            onClick={handleCopyLink}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '6px',
              padding: '8px 14px',
              color: 'var(--text-primary)',
              fontSize: '0.825rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {copiedLink ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            {copiedLink ? 'Link Copied' : 'Copy Board Link'}
          </button>

          <button
            onClick={onClose}
            style={{
              backgroundColor: 'var(--primary)',
              border: 'none',
              color: '#fff',
              padding: '8px 18px',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
