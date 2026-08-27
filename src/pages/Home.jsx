import React from 'react';
import { Container, Card, Button, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
 
    const handleLogout = () => {
        logout();
        navigate('/login');
    };
 
    return (
        <Container className="mt-4 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2>INOVATION CENTER</h2>
                    {isAuthenticated && (
                        <p className="text-success mb-0">Welcome , {user?.fullName}!</p>
                    )}
                </div>
 
                {isAuthenticated ? (
                    <Button variant="outline-secondary" size="sm" onClick={handleLogout}>
                        Logout
                    </Button>
                ) : (
                    <Button variant="primary" size="sm" onClick={() => navigate('/login')}>
                        Login
                    </Button>
                )}
            </div>
 
            <Row className="g-0">
                {!isAdmin() && (
                    <Col md={4}>
                        <Card className="h-100 text-center">
                            <Card.Body className="d-flex flex-column">
                                <Card.Title></Card.Title>
                                <Card.Text className="flex-grow-5">
                                    Submit your application with all required documents
                                </Card.Text>
                                <Button variant="primary" onClick={() => navigate('/submit')}>
                                    Apply Now
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                )}
 
                {!isAdmin() && (
                    <Col md={5}>
                        <Card className="h-100 text-center">
                            <Card.Body className="d-flex flex-column">
                                <Card.Title></Card.Title>
                                <Card.Text className="flex-grow-1">
                                    Check your application status with your Tracking ID
                                </Card.Text>
                                <Button variant="info" onClick={() => navigate('/track')}>
                                    Track Now
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                )}
 
                {isAdmin() && (
                    <Col md={4}>
                        <Card className="h-100 text-center border-primary">
                            <Card.Body className="d-flex flex-column">
                                <Card.Title>Admin Dashboard</Card.Title>
                                <Card.Text className="flex-grow-1">
                                    Manage applications, review, approve or reject
                                </Card.Text>
                                <Card.Text className="flex-grow-1">
                                    add available position
                                </Card.Text>
                                <Button variant="primary" onClick={() => navigate('/admin')}>
                                    Go to Admin
                                </Button>
                                
                            </Card.Body>
                        </Card>
                    </Col>
                )}
            </Row>
            <Card className="mt-4">
                <Card.Body>
                    <Card.Title>Quick Links</Card.Title>
                    <div className="d-flex flex-column">
                        {!isAdmin() && (
                            <a href="/track" onClick={(e) => { e.preventDefault(); navigate('/track'); }}>
                                Track Application
                            </a>
                        )}
                        {!isAdmin() && (
                            <a href="/submit" onClick={(e) => { e.preventDefault(); navigate('/submit'); }}>
                                Submit Application
                            </a>
                        )}
                        {isAdmin() && (
                            <a href="/admin" onClick={(e) => { e.preventDefault(); navigate('/admin'); }}>
                                Admin Dashboard
                            </a>
                        )}
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};
 
export default Home;
 