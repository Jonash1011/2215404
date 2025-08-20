import React, { useEffect, useState } from 'react';
import { Box, Container, Typography, CircularProgress, Paper, Button } from '@mui/material';
import { CheckCircle, Error, OpenInNew } from '@mui/icons-material';
import urlService from './urlService';

const URLRedirect = ({ shortCode }) => {
  const [urlData, setUrlData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const handleRedirect = async () => {
      try {
        setLoading(true);
        
        // Get URL data from service
        const data = urlService.getUrlByCode(shortCode);
        
        if (!data) {
          setError('URL not found');
          setLoading(false);
          return;
        }

        setUrlData(data);
        
        // Increment click count
        urlService.incrementClicks(shortCode);
        
        // Simulate redirect delay for better UX
        setTimeout(() => {
          setRedirecting(true);
          // Actually redirect to the original URL
          window.location.href = data.originalUrl;
        }, 2000);
        
      } catch (err) {
        setError('Failed to process redirect');
        setLoading(false);
      }
    };

    if (shortCode) {
      handleRedirect();
    }
  }, [shortCode]);

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={24}
            sx={{
              p: 4,
              borderRadius: 3,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              textAlign: 'center'
            }}
          >
            <CircularProgress size={60} sx={{ mb: 2, color: '#667eea' }} />
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
              Processing Redirect...
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Please wait while we redirect you to your destination
            </Typography>
          </Paper>
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={24}
            sx={{
              p: 4,
              borderRadius: 3,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              textAlign: 'center'
            }}
          >
            <Error sx={{ fontSize: 60, color: '#e74c3c', mb: 2 }} />
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
              URL Not Found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              The shortened URL you're looking for doesn't exist or has expired.
            </Typography>
            <Button
              variant="contained"
              onClick={() => window.location.href = '/'}
              sx={{
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #5a6fd8, #6a4190)'
                }
              }}
            >
              Go to Homepage
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  if (redirecting) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={24}
            sx={{
              p: 4,
              borderRadius: 3,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              textAlign: 'center'
            }}
          >
            <CheckCircle sx={{ fontSize: 60, color: '#27ae60', mb: 2 }} />
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
              Redirecting...
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              You're being redirected to:
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                p: 2, 
                bgcolor: '#f8f9fa', 
                borderRadius: 1, 
                fontFamily: 'monospace',
                wordBreak: 'break-all',
                mb: 3
              }}
            >
              {urlData?.originalUrl}
            </Typography>
            <Button
              variant="outlined"
              startIcon={<OpenInNew />}
              onClick={() => window.location.href = urlData?.originalUrl}
              sx={{ borderRadius: 2 }}
            >
              Click here if not redirected automatically
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return null;
};

export default URLRedirect;
