import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Form, Alert, Spinner, Row, Col, Card } from 'react-bootstrap';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const statusVariant = {
    PENDING: 'warning',
    REVIEWED: 'info',
    ADMITTED: 'success',
    REJECTED: 'danger',
};

const AdminDashboard = () => {
    const { user } = useAuth();
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [reviewingId, setReviewingId] = useState(null);
    const [notes, setNotes] = useState('');

    const fetchApplications = async (status = 'ALL') => {
        setLoading(true);
        setError('');
        try {
            const url = status === 'ALL'
                ? '/admin/applications'
                : `/admin/applications/status/${status}`;
            const response = await api.get(url);
            setApplications(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load applications');
        }
        setLoading(false);
    };

    const fetchStats = async () => {
        try {
            const response = await api.get('/admin/stats');
            setStats(response.data);
        } catch (err) {
            console.error('Failed to load stats', err);
        }
    };

    useEffect(() => {
        fetchApplications(statusFilter);
        fetchStats();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [statusFilter]);

    const handleReview = async (id, decision) => {
        try {
            await api.put(`/admin/applications/${id}/review`, {
                decision,
                notes,
                reviewer: user?.fullName || user?.username || 'HR Admin',
            });
            toast.success(`Application marked as ${decision.toLowerCase()}`);
            setReviewingId(null);
            setNotes('');
            fetchApplications(statusFilter);
            fetchStats();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Review failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this application? This cannot be undone.')) {
            return;
        }
        try {
            await api.delete(`/admin/applications/${id}`);
            toast.success('Application deleted');
            fetchApplications(statusFilter);
            fetchStats();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed');
        }
    };

    return (
        <Container fluid className="mt-4">
            <h2 className="mb-4">HR Admin Dashboard</h2>

            {stats && (
                <Row className="mb-4 g-3">
                    <Col md={2}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>{stats.total}</h4>
                                <small className="text-muted">Total</small>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={2}>
                        <Card className="text-center border-warning">
                            <Card.Body>
                                <h4>{stats.pending}</h4>
                                <small className="text-muted">Pending</small>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={2}>
                        <Card className="text-center border-info">
                            <Card.Body>
                                <h4>{stats.reviewed}</h4>
                                <small className="text-muted">Reviewed</small>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={2}>
                        <Card className="text-center border-success">
                            <Card.Body>
                                <h4>{stats.admitted}</h4>
                                <small className="text-muted">Admitted</small>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={2}>
                        <Card className="text-center border-danger">
                            <Card.Body>
                                <h4>{stats.rejected}</h4>
                                <small className="text-muted">Rejected</small>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            )}

            <Form.Group className="mb-3" style={{ maxWidth: '250px' }}>
                <Form.Label>Filter by Status</Form.Label>
                <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="ALL">All</option>
                    <option value="PENDING">PENDING</option>
                    <option value="REVIEWED">REVIEWED</option>
                    <option value="ADMITTED">ADMITTED</option>
                    <option value="REJECTED">REJECTED</option>
                </Form.Select>
            </Form.Group>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading ? (
                <Spinner animation="border" />
            ) : (
                <Table striped bordered hover responsive>
                    <thead>
                        <tr>
                            <th>Tracking ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Position</th>
                            <th>Status</th>
                            <th>Applied</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.map((app) => (
                            <React.Fragment key={app.id}>
                                <tr>
                                    <td>{app.trackingId}</td>
                                    <td>{app.fullName}</td>
                                    <td>{app.email}</td>
                                    <td>{app.position}</td>
                                    <td>
                                        <Badge bg={statusVariant[app.status] || 'secondary'}>
                                            {app.status}
                                        </Badge>
                                    </td>
                                    <td>{app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : '-'}</td>
                                    <td>
                                        {(app.status === 'PENDING' || app.status === 'REVIEWED') ? (
                                            <Button
                                                size="sm"
                                                variant="outline-primary"
                                                onClick={() => setReviewingId(reviewingId === app.id ? null : app.id)}
                                            >
                                                {reviewingId === app.id ? 'Cancel' : 'Review'}
                                            </Button>
                                        ) : (
                                            <span className="text-muted small">Decision final</span>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="outline-danger"
                                            className="ms-2"
                                            onClick={() => handleDelete(app.id)}
                                        >
                                            Delete
                                        </Button>
                                    </td>
                                </tr>
                                {reviewingId === app.id && (app.status === 'PENDING' || app.status === 'REVIEWED') && (
                                    <tr>
                                        <td colSpan={7}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Notes</Form.Label>
                                                <Form.Control
                                                    as="textarea"
                                                    rows={2}
                                                    value={notes}
                                                    onChange={(e) => setNotes(e.target.value)}
                                                    placeholder="Optional review notes"
                                                />
                                            </Form.Group>
                                            {app.status === 'PENDING' && (
                                                <Button
                                                    size="sm"
                                                    variant="info"
                                                    className="me-2"
                                                    onClick={() => handleReview(app.id, 'REVIEWED')}
                                                >
                                                    Mark as Reviewed
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                variant="success"
                                                className="me-2"
                                                onClick={() => handleReview(app.id, 'ADMITTED')}
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="danger"
                                                onClick={() => handleReview(app.id, 'REJECTED')}
                                            >
                                                Reject
                                            </Button>
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        ))}
                    </tbody>
                </Table>
            )}
        </Container>
    );
};

export default AdminDashboard;