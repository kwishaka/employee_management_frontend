
import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

const statusVariant = {
    PENDING: 'warning',
    ADMITTED: 'info',
   
    REJECTED: 'danger',
};

const TrackStatus = () => {
    const { trackingId: urlTrackingId } = useParams();
    const navigate = useNavigate();
    const [trackingId, setTrackingId] = useState(urlTrackingId || '');
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchStatus = async (id) => {
        if (!id) return;
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const response = await api.get(`/applications/track/${id}`);
            setResult(response.data);
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.statusText ||
                'Application not found. Please check your Tracking ID.';
            setError(message);
            toast.error(message);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (urlTrackingId) {
            fetchStatus(urlTrackingId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [urlTrackingId]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!trackingId.trim()) {
            toast.error('Please enter a Tracking ID');
            return;
        }
        navigate(`/track/${trackingId.trim()}`);
        fetchStatus(trackingId.trim());
    };

    return (
        <Container className="d-flex justify-content-center" style={{ minHeight: '70vh' }}>
            <div style={{ width: '500px', marginTop: '3rem' }}>
                <Card>
                    <Card.Header className="text-center bg-primary text-white">
                        <h3>Track Application</h3>
                    </Card.Header>
                    <Card.Body>
                        <Form onSubmit={handleSubmit} className="mb-3">
                            <Form.Group className="mb-3">
                                <Form.Label>Tracking ID</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter your Tracking ID"
                                    value={trackingId}
                                    onChange={(e) => setTrackingId(e.target.value)}
                                />
                            </Form.Group>
                            <Button variant="primary" type="submit" className="w-100" disabled={loading}>
                                {loading ? 'Checking...' : 'Check Status'}
                            </Button>
                        </Form>

                        {error && <Alert variant="danger">{error}</Alert>}

                        {result && (
                            <Card className="mt-3 border-0 bg-light">
                                <Card.Body>
                                    <p className="mb-2">
                                        <strong>Tracking ID:</strong> {result.trackingId}
                                    </p>
                                    <p className="mb-2">
                                        <strong>Name:</strong> {result.fullName}
                                    </p>
                                    <p className="mb-2">
                                        <strong>Email:</strong> {result.email}
                                    </p>
                                    <p className="mb-2">
                                        <strong>Status:</strong>{' '}
                                        <Badge bg={statusVariant[result.status] || 'secondary'}>
                                            {result.status}
                                        </Badge>
                                    </p>
                                    {result.statusDescription && (
                                        <p className="mb-2 text-muted">{result.statusDescription}</p>
                                    )}
                                    {result.appliedDate && (
                                        <p className="mb-1">
                                            <small className="text-muted">
                                                Applied: {new Date(result.appliedDate).toLocaleString()}
                                            </small>
                                        </p>
                                    )}
                                    {result.reviewedAt && (
                                        <p className="mb-1">
                                            <small className="text-muted">
                                                Reviewed: {new Date(result.reviewedAt).toLocaleString()}
                                            </small>
                                        </p>
                                    )}
                                    {result.hrNotes && (
                                        <Alert variant="info" className="mt-2 mb-0">
                                            <strong>HR Notes:</strong> {result.hrNotes}
                                        </Alert>
                                    )}
                                </Card.Body>
                            </Card>
                        )}
                    </Card.Body>
                </Card>
            </div>
        </Container>
    );
};

export default TrackStatus;

export default function Track() { return <div>Track Component</div>; }
