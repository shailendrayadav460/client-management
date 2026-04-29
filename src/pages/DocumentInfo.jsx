import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import DocViewer, { DocViewerRenderers } from "react-doc-viewer";
import { documentService } from '../services/documentService';
import { ArrowLeft, FileText, Trash2, X, File, FileImage, FileSpreadsheet, Film } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function getFileIcon(filename) {
    if (!filename) return <FileText size={26} className="text-orange-400" />;
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext))
        return <FileImage size={26} className="text-pink-400" />;
    if (['xlsx', 'xls', 'csv'].includes(ext))
        return <FileSpreadsheet size={26} className="text-green-500" />;
    if (['mp4', 'mov', 'avi', 'mkv'].includes(ext))
        return <Film size={26} className="text-purple-400" />;
    if (['pdf'].includes(ext))
        return <FileText size={26} className="text-red-400" />;
    return <File size={26} className="text-orange-400" />;
}

function getFileGradient(filename) {
    if (!filename) return 'linear-gradient(135deg, #fff0eb, #ffd6c7)';
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext))
        return 'linear-gradient(135deg, #fff0f6, #ffd6e8)';
    if (['xlsx', 'xls', 'csv'].includes(ext))
        return 'linear-gradient(135deg, #f0fff4, #d8f5e6)';
    if (['mp4', 'mov', 'avi', 'mkv'].includes(ext))
        return 'linear-gradient(135deg, #f5f0ff, #e8d6ff)';
    if (['pdf'].includes(ext))
        return 'linear-gradient(135deg, #fff0f0, #ffd6d6)';
    return 'linear-gradient(135deg, #fff0eb, #ffd6c7)';
}

export default function DocumentInfo() {
    const { id: folderPath } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const folderName = location.state?.folderName || folderPath;
    const [loading, setLoading] = useState(true);
    const [documents, setDocuments] = useState([]);

    const [showModal, setShowModal] = useState(false);
    const [selectedDocumentIndex, setSelectedDocumentIndex] = useState(0);

    useEffect(() => {
        async function fetchDocuments() {
            setLoading(true);
            try {
                const response = await documentService.getDocuments(folderPath);
                setDocuments(response.data || []);
            } catch (error) {
                toast.error("Failed to load documents");
            } finally {
                setLoading(false);
            }
        }
        if (folderPath) fetchDocuments();
    }, [folderPath]);

    const handleOpenViewer = (index) => {
        setSelectedDocumentIndex(index);
        setShowModal(true);
    };

    const handleDelete = () => {
        toast.info("Delete functionality not fully mapped yet.");
        setShowModal(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <ToastContainer theme="colored" position="top-right" />

            {/* ── Hero Header ── */}
            <div
                className="relative overflow-hidden px-5 pt-8 pb-6"
                style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #F7414B 45%, #C0392B 100%)' }}
            >
                <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-20"
                    style={{ background: 'rgba(255,255,255,0.3)' }} />
                <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full opacity-10"
                    style={{ background: 'rgba(255,255,255,0.4)' }} />

                <div className="relative z-10 flex items-center gap-4">
                    <button
                        onClick={() => navigate('/documents')}
                        className="flex-shrink-0 text-white/90 hover:text-white transition-colors active:scale-90"
                    >
                        <ArrowLeft size={32} strokeWidth={2.5} />
                    </button>
                    <div>
                        <p className="text-white/70 text-[10px] font-semibold uppercase tracking-widest mb-0.5">Documents</p>
                        <h1 className="text-white text-xl font-bold tracking-tight mb-0.5">{folderName}</h1>
                        <p className="text-white/70 text-xs">{documents.length} file{documents.length !== 1 ? 's' : ''} in this folder</p>
                    </div>
                </div>
            </div>

            {/* ── Content ── */}
            <div className="px-5 mt-5">
                {loading ? (
                    <div className="grid grid-cols-2 gap-3">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-36 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse rounded-2xl" />
                        ))}
                    </div>
                ) : documents.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-orange-200">
                        <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #fff0eb, #ffd6c7)' }}>
                            <FileText size={28} className="text-orange-400" />
                        </div>
                        <p className="text-gray-600 font-semibold text-sm">This folder is empty</p>
                        <p className="text-xs text-gray-400 mt-1">Uploaded documents will appear here</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {documents.map((item, index) => {
                            const filename = item.upload?.original_filename;
                            return (
                                <div
                                    key={index}
                                    onClick={() => handleOpenViewer(index)}
                                    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md active:scale-95 transition-all cursor-pointer flex flex-col items-center text-center relative overflow-hidden"
                                >
                                    {/* top accent line */}
                                    <div className="absolute top-0 left-0 w-full h-1 rounded-t-2xl"
                                        style={{ background: 'linear-gradient(90deg, #FF6B35, #F7414B)' }} />

                                    <div
                                        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 mt-1"
                                        style={{ background: getFileGradient(filename) }}
                                    >
                                        {getFileIcon(filename)}
                                    </div>

                                    <h4 className="font-bold text-gray-800 text-xs w-full truncate" title={filename}>
                                        {filename || "Document"}
                                    </h4>

                                    <span className="text-[10px] text-gray-400 mt-1 font-medium px-2 py-0.5 rounded-full"
                                        style={{ background: 'linear-gradient(135deg, #fff0eb, #ffd6c7)' }}>
                                        {item.upload?.size ? `${item.upload.size} KB` : 'Unknown Size'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── Document Viewer Modal ── */}
            {showModal && documents.length > 0 && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
                    <div className="bg-white rounded-t-3xl shadow-2xl w-full h-[92vh] flex flex-col overflow-hidden">

                        {/* Modal Header */}
                        <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100"
                            style={{ background: 'linear-gradient(135deg, #fff8f6, #fff0eb)' }}>
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7414B)' }}>
                                    <FileText size={18} className="text-white" />
                                </div>
                                <h3 className="text-sm font-bold text-gray-800 truncate">
                                    {documents[selectedDocumentIndex].upload?.original_filename}
                                </h3>
                            </div>
                            <div className="flex gap-2 ml-3 flex-shrink-0">
                                <button
                                    onClick={handleDelete}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs transition-colors"
                                    style={{ background: '#fff0f0', color: '#e53e3e' }}>
                                    <Trash2 size={14} /> Delete
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Drag handle */}
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-gray-300" />

                        {/* Viewer */}
                        <div className="flex-1 bg-gray-100 overflow-hidden">
                            <DocViewer
                                pluginRenderers={DocViewerRenderers}
                                documents={[{
                                    uri: import.meta.env.VITE_MAIN_URL + documents[selectedDocumentIndex].upload?.filepath
                                }]}
                                config={{
                                    header: { disableHeader: true, disableFileName: true, retainURLParams: false }
                                }}
                                style={{ height: '100%', width: '100%' }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}