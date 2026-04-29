import React, { useState, useRef, useEffect, Fragment } from "react";
import { Link, useNavigate } from "react-router-dom";
import { documentService } from '../services/documentService';
import { memberService } from '../services/memberService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Plus, UserPlus, Upload, Folder, MoreVertical, X, FileText, Trash2, Edit, ArrowLeft, ChevronRight } from 'lucide-react';
import Example from '../components/Document/CheckBox';
import CustomModal from '../components/Document/CustomModal';

export default function Document() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isEditFolderModalOpen, setIsEditFolderModalOpen] = useState(false);

  const [folders, setFolders] = useState([]);
  const [members, setMembers] = useState([]);
  const [reload, setReload] = useState(false);

  const [folderName, setFolderName] = useState('');
  const [memberForm, setMemberForm] = useState({ first_name: '', last_name: '', email: '', mobile: '' });
  const [memberImage, setMemberImage] = useState(null);
  const [selectedFolderToEdit, setSelectedFolderToEdit] = useState(null);

  const [uploadFile, setUploadFile] = useState(null);
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFolderId, setUploadFolderId] = useState('');

  const [openDropdownId, setOpenDropdownId] = useState(null);

  const currentSelected = useRef([]);
  const handleSelectMembers = (data) => {
    currentSelected.current = data ? data.map(option => option.value) : [];
  };

  useEffect(() => {
    fetchData();
  }, [reload]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [foldersRes, membersRes] = await Promise.all([
        documentService.getFolders(),
        memberService.getMembers()
      ]);
      setFolders(foldersRes.data || []);
      setMembers(membersRes.data || []);
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return toast.error('Folder name is required');
    setSubmitting(true);
    try {
      await documentService.createFolder({ folder_name: folderName, members: currentSelected.current });
      toast.success('Folder created successfully');
      setFolderName('');
      currentSelected.current = [];
      setIsFolderModalOpen(false);
      setReload(r => !r);
    } catch (err) {
      toast.error('Failed to create folder');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateFolder = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return toast.error('Folder name is required');
    setSubmitting(true);
    try {
      await documentService.updateFolder(selectedFolderToEdit.id, { folder_name: folderName, members: currentSelected.current });
      toast.success('Folder updated successfully');
      setIsEditFolderModalOpen(false);
      setReload(r => !r);
    } catch (err) {
      toast.error('Failed to update folder');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFolder = async (id) => {
    if (!window.confirm('Are you sure you want to delete this folder?')) return;
    try {
      await documentService.deleteFolder(id);
      toast.success('Folder deleted');
      setReload(r => !r);
    } catch (err) {
      toast.error('Failed to delete folder');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return toast.error("Please select a file");
    if (!uploadFolderId) return toast.error("Please select a folder");
    setSubmitting(true);
    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('user_folder_id', uploadFolderId);
    if (uploadFileName.trim()) formData.append('file_name', uploadFileName);
    try {
      await documentService.uploadDocument(formData);
      toast.success('File uploaded successfully');
      setUploadFile(null);
      setUploadFileName('');
      setIsUploadModalOpen(false);
      setReload(r => !r);
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData();
    Object.keys(memberForm).forEach(key => formData.append(key, memberForm[key]));
    if (memberImage) formData.append('profile_image', memberImage);
    try {
      await memberService.createMember(formData);
      toast.success('Member created successfully');
      setIsMemberModalOpen(false);
      setMemberForm({ first_name: '', last_name: '', email: '', mobile: '' });
      setMemberImage(null);
      setReload(r => !r);
    } catch (err) {
      toast.error('Failed to create member check details');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <ToastContainer theme="colored" position="top-right" />

      {/* ── Hero Header Banner ── */}
      <div
        className="relative overflow-hidden px-5 pt-8 pb-6"
        style={{
          background: 'linear-gradient(135deg, #FF6B35 0%, #F7414B 45%, #C0392B 100%)',
        }}
      >
        {/* decorative blobs */}
        <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-20"
          style={{ background: 'rgba(255,255,255,0.3)' }} />
        <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full opacity-10"
          style={{ background: 'rgba(255,255,255,0.4)' }} />

        <div className="relative z-10 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-shrink-0 text-white/90 hover:text-white transition-colors active:scale-90"
          >
            <ArrowLeft size={32} strokeWidth={2.5} />
          </button>
          <div>
            <p className="text-white/70 text-[10px] font-semibold uppercase tracking-widest mb-0.5">Your Workspace</p>
            <h1 className="text-white text-xl font-bold tracking-tight mb-0.5">Documents</h1>
            <p className="text-white/70 text-xs">Manage files & folders for your members</p>
          </div>
        </div>
      </div>

      {/* ── Quick Action Buttons ── */}
      <div className="px-5 -mt-5 relative z-20">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 flex gap-3">
          <button
            onClick={() => setIsMemberModalOpen(true)}
            className="flex-1 flex flex-col items-center gap-2 py-3 rounded-xl transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg, #fff5f0, #ffe8e0)' }}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #FF6B35, #F7414B)' }}>
              <UserPlus size={18} className="text-white" />
            </div>
            <span className="text-xs font-semibold text-gray-700">Member</span>
          </button>

          <button
            onClick={() => setIsFolderModalOpen(true)}
            className="flex-1 flex flex-col items-center gap-2 py-3 rounded-xl transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg, #f0f4ff, #e0e8ff)' }}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
              <Folder size={18} className="text-white" />
            </div>
            <span className="text-xs font-semibold text-gray-700">New Folder</span>
          </button>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex-1 flex flex-col items-center gap-2 py-3 rounded-xl transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg, #f0fff4, #d8f5e6)' }}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #11998e, #38ef7d)' }}>
              <Upload size={18} className="text-white" />
            </div>
            <span className="text-xs font-semibold text-gray-700">Upload</span>
          </button>
        </div>
      </div>

      <div className="px-5 mt-6 space-y-6">

        {/* ── Folders Section ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Folder size={18} className="text-orange-500" />
              Folders
            </h2>
            <span className="text-xs text-gray-400 font-medium">{folders.length} total</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-36 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : folders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border-2 border-dashed border-orange-200">
              <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #fff0eb, #ffd6c7)' }}>
                <Folder size={28} className="text-orange-400" />
              </div>
              <p className="text-gray-600 font-semibold text-sm">No folders yet</p>
              <p className="text-xs text-gray-400 mt-1">Tap "New Folder" to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {folders.map(folder => (
                <div
                  key={folder.id}
                  className="relative bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer active:scale-95 overflow-hidden"
                  onClick={() => navigate(`/information/${folder.id}`, { state: { folderName: folder.folder_name } })}
                >
                  {/* subtle gradient accent top-left */}
                  <div className="absolute top-0 left-0 w-full h-1 rounded-t-2xl"
                    style={{ background: 'linear-gradient(90deg, #FF6B35, #F7414B)' }} />

                  <div className="absolute top-3 right-3">
                    <button
                      onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === folder.id ? null : folder.id); }}
                      className="text-gray-400 hover:text-gray-600 p-1 rounded-lg transition-colors"
                    >
                      <MoreVertical size={15} />
                    </button>
                    {openDropdownId === folder.id && (
                      <div
                        className="absolute right-0 top-7 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 w-32 z-50 text-left"
                        onClick={e => e.stopPropagation()}
                      >
                        <button onClick={() => navigate(`/information/${folder.id}`, { state: { folderName: folder.folder_name } })}
                          className="w-full text-left px-3 py-2 hover:bg-gray-50 text-xs text-gray-700 flex items-center gap-2 font-medium">
                          <FileText size={13} /> Open
                        </button>
                        <button onClick={() => { setOpenDropdownId(null); setSelectedFolderToEdit(folder); setFolderName(folder.folder_name); setIsEditFolderModalOpen(true); }}
                          className="w-full text-left px-3 py-2 hover:bg-gray-50 text-xs text-gray-700 flex items-center gap-2 font-medium">
                          <Edit size={13} /> Edit
                        </button>
                        <div className="border-t border-gray-100 my-1" />
                        <button onClick={() => { setOpenDropdownId(null); handleDeleteFolder(folder.id); }}
                          className="w-full text-left px-3 py-2 hover:bg-red-50 text-xs text-red-500 flex items-center gap-2 font-medium">
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3 mt-1"
                    style={{ background: 'linear-gradient(135deg, #fff0eb, #ffd6c7)' }}>
                    <Folder size={22} className="text-orange-500" fill="#FF6B3533" />
                  </div>

                  <h3 className="font-bold text-gray-800 text-sm truncate pr-6 mb-0.5">{folder.folder_name}</h3>
                  <p className="text-xs text-gray-400">{folder.documents || 0} files</p>

                  {folder.members && folder.members.length > 0 && (
                    <div className="flex -space-x-2 mt-2">
                      {folder.members.slice(0, 3).map((m, i) => (
                        <img key={i} title={m.name}
                          className="w-6 h-6 rounded-full border-2 border-white object-cover shadow-sm"
                          src={m.profile_image || `https://ui-avatars.com/api/?name=${m.name}&background=FF6B35&color=fff`}
                          alt={m.name} />
                      ))}
                      {folder.members.length > 3 && (
                        <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center">
                          <span className="text-[9px] font-bold text-gray-500">+{folder.members.length - 3}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Members Overview ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <UserPlus size={18} className="text-orange-500" />
              Members Overview
            </h2>
            <span className="text-xs text-gray-400 font-medium">{members.length} members</span>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {members.length === 0 ? (
              <div className="py-10 text-center">
                <div className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #fff0eb, #ffd6c7)' }}>
                  <UserPlus size={24} className="text-orange-400" />
                </div>
                <p className="text-sm text-gray-500 font-medium">No members yet</p>
                <p className="text-xs text-gray-400 mt-1">Create your first member</p>
              </div>
            ) : (
              members.map((member, idx) => (
                <div key={member.id}
                  className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${idx !== members.length - 1 ? 'border-b border-gray-50' : ''}`}>
                  <div className="relative flex-shrink-0">
                    <img
                      src={member.profile_image || `https://ui-avatars.com/api/?name=${member.first_name}+${member.last_name}&background=FF6B35&color=fff&bold=true`}
                      className="w-11 h-11 rounded-full object-cover shadow-sm border-2 border-orange-100"
                      alt={member.first_name}
                    />
                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white"
                      style={{ background: 'linear-gradient(135deg, #11998e, #38ef7d)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">
                      {member.first_name} {member.last_name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{member.email || member.mobile}</p>
                  </div>
                  <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* ── MODALS ── */}

      {/* Create Member Modal */}
      <CustomModal isOpen={isMemberModalOpen} onClose={() => setIsMemberModalOpen(false)} title="Create New Member">
        <form onSubmit={handleCreateMember} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">First Name</label>
              <input required type="text" value={memberForm.first_name}
                onChange={e => setMemberForm({ ...memberForm, first_name: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-gray-50/50"
                placeholder="John" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Last Name</label>
              <input required type="text" value={memberForm.last_name}
                onChange={e => setMemberForm({ ...memberForm, last_name: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-gray-50/50"
                placeholder="Doe" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Email Address</label>
            <input required type="email" value={memberForm.email}
              onChange={e => setMemberForm({ ...memberForm, email: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-gray-50/50"
              placeholder="john@example.com" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Mobile Number</label>
            <input required type="tel" maxLength={10} value={memberForm.mobile}
              onChange={e => setMemberForm({ ...memberForm, mobile: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-gray-50/50"
              placeholder="1234567890" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Profile Image (Optional)</label>
            <input type="file" accept="image/*"
              onChange={e => setMemberImage(e.target.files[0])}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm outline-none bg-gray-50/50" />
          </div>
          <button disabled={submitting} type="submit"
            className="w-full text-white font-bold py-3.5 rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95 mt-2 disabled:opacity-50 disabled:active:scale-100 text-sm"
            style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #F7414B 100%)' }}>
            {submitting ? 'Creating...' : 'Save Member'}
          </button>
        </form>
      </CustomModal>

      {/* Create Folder Modal */}
      <CustomModal isOpen={isFolderModalOpen} onClose={() => setIsFolderModalOpen(false)} title="Create Folder">
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Folder Name</label>
            <input required autoFocus type="text" value={folderName}
              onChange={e => setFolderName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-gray-50/50"
              placeholder="e.g. Invoices 2024" />
          </div>
          <div className="z-50 relative">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Select Members (Optional)</label>
            <Example selected={handleSelectMembers} options={members} defaultValue={[]} />
          </div>
          <button disabled={submitting} type="submit"
            className="w-full text-white font-bold py-3.5 rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95 mt-2 disabled:opacity-50 disabled:active:scale-100 text-sm"
            style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #F7414B 100%)' }}>
            {submitting ? 'Creating...' : 'Create Folder'}
          </button>
        </form>
      </CustomModal>

      {/* Edit Folder Modal */}
      <CustomModal isOpen={isEditFolderModalOpen} onClose={() => setIsEditFolderModalOpen(false)} title="Edit Folder">
        <form onSubmit={handleUpdateFolder} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Folder Name</label>
            <input required autoFocus type="text" value={folderName}
              onChange={e => setFolderName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-gray-50/50"
              placeholder="Folder name" />
          </div>
          <div className="z-50 relative">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Update Members (Optional)</label>
            <Example
              selected={handleSelectMembers}
              options={members}
              defaultValue={selectedFolderToEdit?.members ? selectedFolderToEdit.members.map(m => ({ label: m.name, value: m.id })) : []}
            />
          </div>
          <button disabled={submitting} type="submit"
            className="w-full text-white font-bold py-3.5 rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95 mt-2 disabled:opacity-50 disabled:active:scale-100 text-sm"
            style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #F7414B 100%)' }}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </CustomModal>

      {/* Upload File Modal */}
      <CustomModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Upload File">
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">File Name (Optional)</label>
            <input type="text" value={uploadFileName}
              onChange={e => setUploadFileName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-gray-50/50"
              placeholder="Enter custom file name" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Select Folder</label>
            <select required value={uploadFolderId}
              onChange={e => setUploadFolderId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition-all bg-white">
              <option value="" disabled>Choose a folder...</option>
              {folders.map(f => <option key={f.id} value={f.id}>{f.folder_name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Choose File</label>
            <div className="border-2 border-dashed border-orange-200 rounded-xl p-6 text-center hover:border-orange-400 transition-colors cursor-pointer relative"
              style={{ background: 'linear-gradient(135deg, #fff8f6, #fff0eb)' }}>
              <input type="file" required
                onChange={e => setUploadFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <div className="w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #F7414B)' }}>
                <Upload size={22} className="text-white" />
              </div>
              <p className="text-sm font-semibold text-gray-700">
                {uploadFile ? uploadFile.name : 'Tap to browse or drag file'}
              </p>
              {uploadFile
                ? <p className="text-xs text-green-500 font-medium mt-1">✓ {(uploadFile.size / 1024).toFixed(1)} KB selected</p>
                : <p className="text-xs text-gray-400 mt-1">Any file type supported</p>
              }
            </div>
          </div>
          <button
            disabled={submitting || !uploadFile || !uploadFolderId}
            type="submit"
            className="w-full text-white font-bold py-3.5 rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95 mt-2 disabled:opacity-50 disabled:active:scale-100 text-sm"
            style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #F7414B 100%)' }}>
            {submitting ? 'Uploading...' : 'Upload File'}
          </button>
        </form>
      </CustomModal>

    </div>
  );
}