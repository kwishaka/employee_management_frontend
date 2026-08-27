import React, { useState, useEffect } from 'react';
import {
    Container,
    Table,
    Badge,
    Button,
    Form,
    Alert,
    Spinner,
    Row,
    Col,
    Card
} from 'react-bootstrap';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const statusVariant = {
    PENDING: 'warning',
    REVIEWED: 'info',
    ADMITTED: 'success',
    REJECTED: 'danger'
};

const AdminDashboard = () => {
    const { user } = useAuth();
    // =========================
    // APPLICATION STATES
    // =========================
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [reviewingId, setReviewingId] = useState(null);
    const [notes, setNotes] = useState('');

    // =========================
    // POSITION STATES
    // =========================
    const [positions, setPositions] = useState([]);
    const [positionLoading, setPositionLoading] = useState(false);

    const [newPosition, setNewPosition] = useState({
        title: '',
        department: '',
        description: '',
        available: true
    });

    // =========================
    // FETCH APPLICATIONS
    // =========================
    const fetchApplications = async (status = 'ALL') => {
        setLoading(true);
        setError('');

        try {
            const url =
                status === 'ALL'
                    ? '/admin/applications'
                    : `/admin/applications/status/${status}`;

            const response = await api.get(url);

            setApplications(response.data || []);
        } catch (err) {
            console.error('Failed to load applications:', err);

            setError(
                err.response?.data?.message ||
                'Failed to load applications'
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // FETCH STATISTICS
    // =========================
    const fetchStats = async () => {
        try {
            const response = await api.get('/admin/stats');

            setStats(response.data);
        } catch (err) {
            console.error(
                'Failed to load statistics:',
                err
            );
        }
    };

    // =========================
    // FETCH POSITIONS
    // =========================
    const fetchPositions = async () => {
        try {
            const response = await api.get('/positions');

            setPositions(response.data || []);
        } catch (err) {
            console.error(
                'Failed to load positions:',
                err
            );
        }
    };

    // =========================
    // POSITION INPUT CHANGE
    // =========================
    const handlePositionChange = (e) => {
        const { name, value } = e.target;

        setNewPosition({
            ...newPosition,
            [name]: value
        });
    };

    // =========================
    // CREATE POSITION
    // =========================
    const handleCreatePosition = async (e) => {
        e.preventDefault();

        try {
            setPositionLoading(true);

            await api.post(
                '/positions/admin',
                newPosition
            );

            toast.success(
                'Position created successfully'
            );

            setNewPosition({
                title: '',
                department: '',
                description: '',
                available: true
            });

            fetchPositions();

        } catch (err) {
            console.error(
                'Failed to create position:',
                err
            );

            toast.error(
                err.response?.data?.message ||
                'Failed to create position'
            );
        } finally {
            setPositionLoading(false);
        }
    };

    // =========================
    // DELETE POSITION
    // =========================
    const handleDeletePosition = async (id) => {
        if (
            !window.confirm(
                'Are you sure you want to remove this position?'
            )
        ) {
            return;
        }

        try {
            await api.delete(`/positions/${id}`);

            toast.success(
                'Position removed successfully'
            );

            fetchPositions();

        } catch (err) {
            console.error(
                'Failed to remove position:',
                err
            );

            toast.error(
                err.response?.data?.message ||
                'Failed to remove position'
            );
        }
    };

    // =========================
    // REVIEW APPLICATION
    // =========================
    const handleReview = async (id, decision) => {
        try {
            await api.put(
                `/admin/applications/${id}/review`,
                {
                    decision,
                    notes,
                    reviewer:
                        user?.fullName ||
                        user?.username ||
                        'HR Admin'
                }
            );

            toast.success(
                `Application marked as ${decision.toLowerCase()}`
            );

            setReviewingId(null);
            setNotes('');

            fetchApplications(statusFilter);
            fetchStats();

        } catch (err) {
            console.error(
                'Review failed:',
                err
            );

            toast.error(
                err.response?.data?.message ||
                'Review failed'
            );
        }
    };

    // =========================
    // DELETE APPLICATION
    // =========================
    const handleDelete = async (id) => {
        if (
            !window.confirm(
                'Are you sure you want to delete this application? This cannot be undone.'
            )
        ) {
            return;
        }

        try {
            await api.delete(
                `/admin/applications/${id}`
            );

            toast.success(
                'Application deleted'
            );

            fetchApplications(statusFilter);
            fetchStats();

        } catch (err) {
            console.error(
                'Delete failed:',
                err
            );

            toast.error(
                err.response?.data?.message ||
                'Delete failed'
            );
        }
    };

    // =========================
    // OPEN RESUME / ID DOCUMENT
    // =========================
    const openDocument = async (
        applicationId,
        documentType
    ) => {
        try {
            const response = await api.get(
                `/admin/applications/${applicationId}/documents/${documentType}`,
                {
                    responseType: 'blob'
                }
            );

            const contentType =
                response.headers['content-type'] ||
                'application/pdf';

            const blob = new Blob(
                [response.data],
                {
                    type: contentType
                }
            );

            const fileURL =
                window.URL.createObjectURL(blob);

            window.open(
                fileURL,
                '_blank',
                'noopener,noreferrer'
            );

        } catch (err) {
            console.error(
                'Failed to open document:',
                err
            );

            toast.error(
                'Failed to open document'
            );
        }
    };

    // =========================
    // LOAD DATA
    // =========================
    useEffect(() => {
        fetchApplications(statusFilter);
        fetchStats();
        fetchPositions();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [statusFilter]);

    // =========================
    // RETURN UI
    // =========================
    return (
        <Container
            fluid
            className="mt-4"
        >

            {/* =========================
                PAGE TITLE
            ========================== */}

            <h2 className="mb-4">
                HR Admin Dashboard
            </h2>

            {/* =========================
                STATISTICS
            ========================== */}

            {stats && (
                <Row className="mb-4 g-3">

                    <Col md={2}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>
                                    {stats.total}
                                </h4>

                                <small className="text-muted">
                                    Total
                                </small>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col md={2}>
                        <Card className="text-center border-warning">
                            <Card.Body>
                                <h4>
                                    {stats.pending}
                                </h4>

                                <small className="text-muted">
                                    Pending
                                </small>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col md={2}>
                        <Card className="text-center border-info">
                            <Card.Body>
                                <h4>
                                    {stats.reviewed}
                                </h4>

                                <small className="text-muted">
                                    Reviewed
                                </small>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col md={2}>
                        <Card className="text-center border-success">
                            <Card.Body>
                                <h4>
                                    {stats.admitted}
                                </h4>

                                <small className="text-muted">
                                    Admitted
                                </small>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col md={2}>
                        <Card className="text-center border-danger">
                            <Card.Body>
                                <h4>
                                    {stats.rejected}
                                </h4>

                                <small className="text-muted">
                                    Rejected
                                </small>
                            </Card.Body>
                        </Card>
                    </Col>

                </Row>
            )}

            {/* =========================
                CREATE POSITION
            ========================== */}

            <Card className="mb-4">

                <Card.Header>
                    <h5 className="mb-0">
                        Create Available Position
                    </h5>
                </Card.Header>

                <Card.Body>

                    <Form
                        onSubmit={
                            handleCreatePosition
                        }
                    >

                        <Row>

                            <Col md={6}>

                                <Form.Group className="mb-3">

                                    <Form.Label>
                                        Position Title
                                    </Form.Label>

                                    <Form.Control
                                        type="text"
                                        name="title"
                                        value={
                                            newPosition.title
                                        }
                                        onChange={
                                            handlePositionChange
                                        }
                                        placeholder="e.g. Software Developer"
                                        required
                                    />

                                </Form.Group>

                            </Col>

                            <Col md={6}>

                                <Form.Group className="mb-3">

                                    <Form.Label>
                                        Department
                                    </Form.Label>

                                    <Form.Control
                                        type="text"
                                        name="department"
                                        value={
                                            newPosition.department
                                        }
                                        onChange={
                                            handlePositionChange
                                        }
                                        placeholder="e.g. IT Department"
                                        required
                                    />

                                </Form.Group>

                            </Col>

                        </Row>

                        <Form.Group className="mb-3">

                            <Form.Label>
                                Description
                            </Form.Label>

                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="description"
                                value={
                                    newPosition.description
                                }
                                onChange={
                                    handlePositionChange
                                }
                                placeholder="Describe the position..."
                                required
                            />

                        </Form.Group>

                        <Form.Check
                            type="checkbox"
                            label="Position is available"
                            name="available"
                            checked={
                                newPosition.available
                            }
                            onChange={(e) =>
                                setNewPosition({
                                    ...newPosition,
                                    available:
                                        e.target.checked
                                })
                            }
                            className="mb-3"
                        />

                        <Button
                            variant="primary"
                            type="submit"
                            disabled={
                                positionLoading
                            }
                        >
                            {positionLoading
                                ? 'Creating...'
                                : 'Create Position'}
                        </Button>

                    </Form>

                </Card.Body>

            </Card>

            {/* =========================
                AVAILABLE POSITIONS
            ========================== */}

            <Card className="mb-4">

                <Card.Header>
                    <h5 className="mb-0">
                        Available Positions
                    </h5>
                </Card.Header>

                <Card.Body>

                    {positions.length === 0 ? (

                        <Alert variant="info">
                            No positions have been
                            created yet.
                        </Alert>

                    ) : (

                        <Table
                            striped
                            bordered
                            hover
                            responsive
                        >

                            <thead>

                                <tr>

                                    <th>
                                        Title
                                    </th>

                                    <th>
                                        Department
                                    </th>

                                    <th>
                                        Description
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {positions.map(
                                    (position) => (

                                        <tr
                                            key={
                                                position.id
                                            }
                                        >

                                            <td>
                                                {
                                                    position.title
                                                }
                                            </td>

                                            <td>
                                                {
                                                    position.department
                                                }
                                            </td>

                                            <td>
                                                {
                                                    position.description
                                                }
                                            </td>

                                            <td>

                                                <Badge
                                                    bg={
                                                        position.available
                                                            ? 'success'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {
                                                        position.available
                                                            ? 'Available'
                                                            : 'Closed'
                                                    }
                                                </Badge>

                                            </td>

                                            <td>

                                                <Button
                                                    size="sm"
                                                    variant="outline-danger"
                                                    onClick={() =>
                                                        handleDeletePosition(
                                                            position.id
                                                        )
                                                    }
                                                >
                                                    Remove
                                                </Button>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </Table>

                    )}

                </Card.Body>

            </Card>

            {/* =========================
                APPLICATION FILTER
            ========================== */}

            <Form.Group
                className="mb-3"
                style={{
                    maxWidth: '250px'
                }}
            >

                <Form.Label>
                    Filter by Status
                </Form.Label>

                <Form.Select
                    value={statusFilter}
                    onChange={(e) =>
                        setStatusFilter(
                            e.target.value
                        )
                    }
                >

                    <option value="ALL">
                        All
                    </option>

                    <option value="PENDING">
                        PENDING
                    </option>

                    <option value="REVIEWED">
                        REVIEWED
                    </option>

                    <option value="ADMITTED">
                        ADMITTED
                    </option>

                    <option value="REJECTED">
                        REJECTED
                    </option>

                </Form.Select>

            </Form.Group>

            {/* =========================
                ERROR
            ========================== */}

            {error && (
                <Alert variant="danger">
                    {error}
                </Alert>
            )}

            {/* =========================
                APPLICATIONS
            ========================== */}

            {loading ? (

                <div className="text-center my-4">

                    <Spinner animation="border" />

                </div>

            ) : applications.length === 0 ? (

                <Alert variant="info">
                    No applications found.
                </Alert>

            ) : (

                <Table
                    striped
                    bordered
                    hover
                    responsive
                >

                    <thead>

                        <tr>

                            <th>
                                Tracking ID
                            </th>

                            <th>
                                Name
                            </th>

                            <th>
                                Email
                            </th>

                            <th>
                                Position
                            </th>

                            <th>
                                Status
                            </th>

                            <th>
                                Applied
                            </th>

                            <th>
                                Actions
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {applications.map(
                            (app) => (

                                <React.Fragment
                                    key={app.id}
                                >

                                    {/* =========================
                                        APPLICATION ROW
                                    ========================== */}

                                    <tr>

                                        <td>
                                            {
                                                app.trackingId
                                            }
                                        </td>

                                        <td>
                                            {
                                                app.fullName
                                            }
                                        </td>

                                        <td>
                                            {
                                                app.email
                                            }
                                        </td>

                                        <td>
                                            {
                                                app.position
                                            }
                                        </td>

                                        <td>

                                            <Badge
                                                bg={
                                                    statusVariant[
                                                        app.status
                                                    ] ||
                                                    'secondary'
                                                }
                                            >
                                                {
                                                    app.status
                                                }
                                            </Badge>

                                        </td>

                                        <td>

                                            {app.appliedDate
                                                ? new Date(
                                                    app.appliedDate
                                                ).toLocaleDateString()
                                                : '-'}

                                        </td>

                                        {/* =========================
                                            ACTIONS
                                        ========================== */}

                                        <td>

                                            {/* Review */}

                                            {(app.status ===
                                                'PENDING' ||
                                                app.status ===
                                                'REVIEWED') ? (

                                                <Button
                                                    size="sm"
                                                    variant="outline-primary"
                                                    onClick={() =>
                                                        setReviewingId(
                                                            reviewingId ===
                                                                app.id
                                                                ? null
                                                                : app.id
                                                        )
                                                    }
                                                >
                                                    {reviewingId ===
                                                    app.id
                                                        ? 'Cancel'
                                                        : 'Review'}
                                                </Button>

                                            ) : (

                                                <span className="text-muted small">
                                                    Decision final
                                                </span>

                                            )}

                                            {/* =========================
                                                OPEN RESUME
                                            ========================== */}

                                            <Button
                                                size="sm"
                                                variant="outline-success"
                                                className="ms-2"
                                                onClick={() =>
                                                    openDocument(
                                                        app.id,
                                                        'resume'
                                                    )
                                                }
                                            >
                                                Open Resume
                                            </Button>

                                            {/* =========================
                                                OPEN ID
                                            ========================== */}

                                            <Button
                                                size="sm"
                                                variant="outline-info"
                                                className="ms-2"
                                                onClick={() =>
                                                    openDocument(
                                                        app.id,
                                                        'idDocument'
                                                    )
                                                }
                                            >
                                                Open ID
                                            </Button>

                                            {/* =========================
                                                DELETE
                                            ========================== */}

                                            <Button
                                                size="sm"
                                                variant="outline-danger"
                                                className="ms-2"
                                                onClick={() =>
                                                    handleDelete(
                                                        app.id
                                                    )
                                                }
                                            >
                                                Delete
                                            </Button>

                                        </td>

                                    </tr>

                                    {/* =========================
                                        REVIEW PANEL
                                    ========================== */}

                                    {reviewingId ===
                                        app.id &&
                                        (
                                            app.status ===
                                                'PENDING' ||
                                            app.status ===
                                                'REVIEWED'
                                        ) && (

                                            <tr>

                                                <td
                                                    colSpan={7}
                                                >

                                                    <Form.Group
                                                        className="mb-2"
                                                    >

                                                        <Form.Label>
                                                            Notes
                                                        </Form.Label>

                                                        <Form.Control
                                                            as="textarea"
                                                            rows={2}
                                                            value={
                                                                notes
                                                            }
                                                            onChange={(e) =>
                                                                setNotes(
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            placeholder="Optional review notes"
                                                        />

                                                    </Form.Group>

                                                    {/* Mark Reviewed */}

                                                    {app.status ===
                                                        'PENDING' && (

                                                        <Button
                                                            size="sm"
                                                            variant="info"
                                                            className="me-2"
                                                            onClick={() =>
                                                                handleReview(
                                                                    app.id,
                                                                    'REVIEWED'
                                                                )
                                                            }
                                                        >
                                                            Mark as Reviewed
                                                        </Button>

                                                    )}

                                                    {/* Approve */}

                                                    <Button
                                                        size="sm"
                                                        variant="success"
                                                        className="me-2"
                                                        onClick={() =>
                                                            handleReview(
                                                                app.id,
                                                                'ADMITTED'
                                                            )
                                                        }
                                                    >
                                                        Approve
                                                    </Button>

                                                    {/* Reject */}

                                                    <Button
                                                        size="sm"
                                                        variant="danger"
                                                        onClick={() =>
                                                            handleReview(
                                                                app.id,
                                                                'REJECTED'
                                                            )
                                                        }
                                                    >
                                                        Reject
                                                    </Button>

                                                </td>

                                            </tr>

                                        )}

                                </React.Fragment>

                            )
                        )}

                    </tbody>

                </Table>

            )}

        </Container>
    );
};

export default AdminDashboard;