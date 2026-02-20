import { useState, useRef, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { createEntry } from '../../lib/storage';
import { calculateHours } from '../../utils/helpers';
import type { EntryType } from '../../types';
import {
    Clock,
    Upload,
    FileText,
    X,
    CheckCircle2,
} from 'lucide-react';

export default function NewEntry() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const fileRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        entryDate: new Date().toISOString().split('T')[0],
        entryType: 'overtime' as EntryType,
        startTime: '',
        endTime: '',
        reason: '',
        projectArea: '',
    });
    const [fileName, setFileName] = useState('');
    const [fileData, setFileData] = useState('');
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const totalHours = formData.startTime && formData.endTime
        ? calculateHours(formData.startTime, formData.endTime)
        : 0;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            setError('Arquivo muito grande. Máximo: 5MB');
            return;
        }
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = () => {
            setFileData(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const removeFile = () => {
        setFileName('');
        setFileData('');
        if (fileRef.current) fileRef.current.value = '';
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (!user) return;
        if (totalHours <= 0) {
            setError('O horário de fim deve ser posterior ao de início');
            return;
        }

        try {
            createEntry({
                userId: user.id,
                entryDate: formData.entryDate,
                entryType: formData.entryType,
                startTime: formData.startTime,
                endTime: formData.endTime,
                totalHours,
                reason: formData.reason,
                projectArea: formData.projectArea,
                attachmentName: fileName || undefined,
                attachmentData: fileData || undefined,
            });

            setSuccess(true);
            setTimeout(() => navigate('/dashboard'), 1500);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao criar registro');
        }
    };

    if (success) {
        return (
            <>
                <div className="page-header">
                    <div>
                        <h1>Novo Registro</h1>
                        <p>Registrar horas extras ou ajustes</p>
                    </div>
                </div>
                <div className="page-body">
                    <div className="card animate-scale-in" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
                        <CheckCircle2 size={64} color="var(--color-success)" style={{ marginBottom: 'var(--space-4)' }} />
                        <h2 style={{ marginBottom: 'var(--space-2)' }}>Registro Enviado!</h2>
                        <p className="text-muted">Sua solicitação foi enviada para aprovação do gestor.</p>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>Novo Registro</h1>
                    <p>Registrar horas extras ou ajustes de ponto</p>
                </div>
            </div>

            <div className="page-body">
                <div className="card animate-fade-in-up" style={{ maxWidth: '720px' }}>
                    <div className="card-header">
                        <h3><Clock size={20} /> Informações do Registro</h3>
                    </div>
                    <div className="card-body">
                        {error && <div className="login-error">{error}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label" htmlFor="entryDate">
                                        Data do Evento <span className="required">*</span>
                                    </label>
                                    <input
                                        id="entryDate"
                                        type="date"
                                        className="form-input"
                                        value={formData.entryDate}
                                        onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="entryType">
                                        Tipo <span className="required">*</span>
                                    </label>
                                    <select
                                        id="entryType"
                                        className="form-select"
                                        value={formData.entryType}
                                        onChange={(e) => setFormData({ ...formData, entryType: e.target.value as EntryType })}
                                        required
                                    >
                                        <option value="overtime">Hora Extra</option>
                                        <option value="missing_clock">Falta de Registro de Ponto</option>
                                        <option value="time_bank">Banco de Horas</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label" htmlFor="startTime">
                                        Hora Início <span className="required">*</span>
                                    </label>
                                    <input
                                        id="startTime"
                                        type="time"
                                        className="form-input"
                                        value={formData.startTime}
                                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="endTime">
                                        Hora Fim <span className="required">*</span>
                                    </label>
                                    <input
                                        id="endTime"
                                        type="time"
                                        className="form-input"
                                        value={formData.endTime}
                                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            {totalHours > 0 && (
                                <div
                                    className="animate-fade-in"
                                    style={{
                                        background: 'var(--color-primary-subtle)',
                                        border: '2px solid var(--color-primary-light)',
                                        borderRadius: 'var(--radius-md)',
                                        padding: 'var(--space-3) var(--space-4)',
                                        marginBottom: 'var(--space-5)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-2)',
                                    }}
                                >
                                    <Clock size={18} color="var(--color-primary)" />
                                    <span style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                                        Total: {totalHours.toFixed(1)} horas
                                    </span>
                                </div>
                            )}

                            <div className="form-group">
                                <label className="form-label" htmlFor="projectArea">
                                    Projeto / Área <span className="required">*</span>
                                </label>
                                <input
                                    id="projectArea"
                                    type="text"
                                    className="form-input"
                                    placeholder="Ex: Projeto Alpha, Manutenção, Inventário..."
                                    value={formData.projectArea}
                                    onChange={(e) => setFormData({ ...formData, projectArea: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="reason">
                                    Motivo <span className="required">*</span>
                                </label>
                                <textarea
                                    id="reason"
                                    className="form-textarea"
                                    placeholder="Descreva o motivo da solicitação..."
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                    required
                                />
                            </div>

                            {/* File Upload */}
                            <div className="form-group">
                                <label className="form-label">Comprovante (opcional)</label>
                                {fileName ? (
                                    <div
                                        className="file-upload has-file"
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: 'var(--space-3) var(--space-4)',
                                        }}
                                    >
                                        <div className="flex items-center gap-2">
                                            <FileText size={20} color="var(--color-success)" />
                                            <span className="text-sm">{fileName}</span>
                                        </div>
                                        <button type="button" className="btn btn-ghost btn-sm" onClick={removeFile}>
                                            <X size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="file-upload" onClick={() => fileRef.current?.click()}>
                                        <input
                                            ref={fileRef}
                                            type="file"
                                            accept="image/*,.pdf"
                                            onChange={handleFileChange}
                                        />
                                        <Upload size={32} className="file-upload-icon" />
                                        <div className="file-upload-text">
                                            <strong>Clique para enviar</strong> ou arraste o arquivo
                                        </div>
                                        <p className="form-hint">Imagens ou PDF, máx 5MB</p>
                                    </div>
                                )}
                            </div>

                            <div className="btn-group" style={{ marginTop: 'var(--space-6)' }}>
                                <button type="submit" className="btn btn-primary btn-lg">
                                    <CheckCircle2 size={18} />
                                    Enviar Solicitação
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline btn-lg"
                                    onClick={() => navigate('/dashboard')}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
