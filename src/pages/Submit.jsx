import React, { useEffect, useState } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

const SubmitApplication = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        position: '',
        education: '',
        workExperience: '',
        resume: null,
        idDocument: null
    });

    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingPositions, setLoadingPositions] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const navigate = useNavigate();

    // Load available positions from backend
    useEffect(() => {
        const fetchPositions = async () => {
            try {
                setLoadingPositions(true);
                const response = await api.get('/positions');
                setPositions(response.data || []);
            } catch (err) {
                console.error('Failed to load positions:', err);
                setError(
                    'Unable to load available positions. Please try again later.'
                );
            } finally {
                setLoadingPositions(false);
            }
        };

        fetchPositions();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.files[0]
        });
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    // Make sure both documents were selected
    if (!formData.resume) {
        const message = 'Please select your resume.';
        setError(message);
        toast.error(message);
        return;
    }

    if (!formData.idDocument) {
        const message = 'Please select your ID document.';
        setError(message);
        toast.error(message);
        return;
    }

    setLoading(true);

    const formDataToSend = new FormData();

    const applicationData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        position: formData.position,
        education: formData.education,
        workExperience: formData.workExperience
    };

    formDataToSend.append(
        'application',
        new Blob([JSON.stringify(applicationData)], {
            type: 'application/json'
        })
    );

    formDataToSend.append('resume', formData.resume);
    formDataToSend.append('idDocument', formData.idDocument);

    try {
        const response = await api.post(
            '/applications/submit',
            formDataToSend
        );

        const trackingId = response.data?.trackingId || '';

        const message =
            `Application submitted successfully! ` +
            `Your Tracking ID is: ${trackingId}`;

        setSuccess(message);
        toast.success(message);

        setTimeout(() => {
            navigate(`/track/${trackingId}`);
        }, 2000);

    } catch (err) {
        const errorMessage =
            err.response?.data?.message ||
            err.response?.data?.error ||
            'Failed to submit application. Please try again.';

        setError(errorMessage);
        toast.error(errorMessage);

    } finally {
        setLoading(false);
    }
};

    return (
        <Container>
            <h2 className="mb-4">Submit Application</h2>

            <Card>
                <Card.Body>

                    {error && (
                        <Alert variant="danger">
                            {error}
                        </Alert>
                    )}
                    {success && (
                        <Alert variant="success">
                            {success}
                        </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>

                        {/* Full Name + Email */}
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Full Name *</Form.Label>

                                    <Form.Control
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Email *</Form.Label>

                                    <Form.Control
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* Phone + Position */}
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Phone</Form.Label>

                                    <Form.Control
                                        type="text"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Position Applying For *
                                    </Form.Label>

                                    <Form.Select
                                        name="position"
                                        value={formData.position}
                                        onChange={handleChange}
                                        required
                                        disabled={loadingPositions}
                                    >
                                        <option value="">
                                            {loadingPositions
                                                ? 'Loading positions...'
                                                : 'Select a position'}
                                        </option>

                                        {positions.map((position) => (
                                            <option
                                                key={position.id}
                                                value={position.title}
                                            >
                                                {position.title}
                                                {position.department
                                                    ? ` - ${position.department}`
                                                    : ''}
                                            </option>
                                        ))}
                                    </Form.Select>

                                    {!loadingPositions &&
                                        positions.length === 0 && (
                                            <Form.Text className="text-danger">
                                                There are currently no available
                                                positions.
                                            </Form.Text>
                                        )}
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* Education */}
                        <Form.Group className="mb-3">
                            <Form.Label>Education *</Form.Label>

                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="education"
                                value={formData.education}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>

                        {/* Work Experience */}
                        <Form.Group className="mb-3">
                            <Form.Label>Work Experience</Form.Label>

                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="workExperience"
                                value={formData.workExperience}
                                onChange={handleChange}
                            />
                        </Form.Group>

                        {/* Files */}
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Resume (PDF) *
                                    </Form.Label>

                                    <Form.Control
                                        type="file"
                                        name="resume"
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileChange}
                                        required
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        ID Document *
                                    </Form.Label>

                                    <Form.Control
                                        type="file"
                                        name="idDocument"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={handleFileChange}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* Submit */}
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={
                                loading ||
                                loadingPositions ||
                                positions.length === 0
                            }
                        >
                            {loading
                                ? 'Submitting...'
                                : 'Submit Application'}
                        </Button>

                        <div className="text-center mt-5">
                            <Link to="/track">
                                Already applied? Track your application
                            </Link>
                        </div>

                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default SubmitApplication;
