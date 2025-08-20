import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { 
  Button, 
  TextField, 
  Typography, 
  Card, 
  CardContent, 
  Box, 
  Container, 
  Paper, 
  IconButton, 
  Snackbar, 
  Alert,
  Chip,
  Divider,
  Grid,
  Fade,
  Slide,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material'
import { 
  ContentCopy, 
  Link, 
  QrCode2, 
  Analytics, 
  History,
  CheckCircle,
  Error,
  Delete,
  Visibility,
  TrendingUp
} from '@mui/icons-material'
import urlService from './urlService'

const API_URL = "http://20.244.56.144/evaluation-service/logs";

// Axios instance with interceptor
const api = axios.create();

api.interceptors.response.use(
  (response) => response,
  (error) => {
    logEvent('frontend', 'error', 'axios', error.message);
    return Promise.reject(error);
  }
);

const logEvent = async (stack, level, pkg, message) => {
  try {
    await axios.post(API_URL, {
      stack,
      level,
      package: pkg,
      message,
    }, {
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_LOGGER_TOKEN}`
      }
    });
  } catch (err) {
    console.error("Logging failed", err);
  }
};

export default function App() {
  const [url, setUrl] = useState('');
  const [shortUrl, setShortUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [urlHistory, setUrlHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState({});

  useEffect(() => {
    // Load existing URLs from service
    loadUrls();
    
    // Show features after a delay for better UX
    const timer = setTimeout(() => setShowFeatures(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const loadUrls = () => {
    const urls = urlService.getAllUrls();
    setUrlHistory(urls);
    setStats(urlService.getStats());
  };

  const saveToHistory = (originalUrl, shortUrl) => {
    const newEntry = {
      id: Date.now(),
      originalUrl,
      shortUrl,
      timestamp: new Date().toLocaleString(),
      clicks: 0
    };
    const updatedHistory = [newEntry, ...urlHistory.slice(0, 9)];
    setUrlHistory(updatedHistory);
    localStorage.setItem('urlHistory', JSON.stringify(updatedHistory));
  };

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const shortenUrl = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!validateUrl(url)) {
      setError('Please enter a valid URL (include http:// or https://)');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Use the URL service to shorten the URL
      const shortenedData = urlService.shortenUrl(url);
      setShortUrl(shortenedData.shortUrl);
      setSuccess('URL shortened successfully!');
      
      // Reload URLs to show the new one
      loadUrls();
      
      logEvent('frontend', 'info', 'shortener', `Shortened URL: ${shortenedData.shortUrl}`);
    } catch (err) {
      setError('Failed to shorten URL. Please try again.');
      logEvent('frontend', 'error', 'shortener', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      shortenUrl();
    }
  };

  const deleteUrl = (shortCode) => {
    if (urlService.deleteUrl(shortCode)) {
      loadUrls();
      setSuccess('URL deleted successfully!');
    } else {
      setError('Failed to delete URL');
    }
  };

  const testRedirect = (shortCode) => {
    // Open the shortened URL in a new tab to test redirection
    const urlData = urlService.getUrlByCode(shortCode);
    if (urlData) {
      // Increment clicks for testing
      urlService.incrementClicks(shortCode);
      loadUrls();
      // Open in new tab
      window.open(urlData.shortUrl, '_blank');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: { xs: 2, md: 4 },
        px: { xs: 1, md: 0 }
      }}
    >
      <Container maxWidth="md">
        {/* Header */}
        <Box textAlign="center" mb={{ xs: 4, md: 6 }}>
          <Typography 
            variant="h2" 
            component="h1" 
            className="main-title"
            sx={{ 
              color: 'white', 
              fontWeight: 700,
              mb: 2,
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              fontSize: { xs: '2.5rem', sm: '3rem', md: '3.75rem' }
            }}
          >
            URL Shortener
          </Typography>
          <Typography 
            variant="h6" 
            className="subtitle"
            sx={{ 
              color: 'rgba(255,255,255,0.9)',
              fontWeight: 300,
              fontSize: { xs: '1rem', md: '1.25rem' }
            }}
          >
            Transform long URLs into short, shareable links instantly
          </Typography>
        </Box>

        {/* Main Form */}
        <Paper 
          elevation={24}
          className="hover-lift"
          sx={{ 
            p: { xs: 2, md: 4 }, 
            borderRadius: 3,
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
          <TextField
            fullWidth
                label="Enter your long URL here"
            variant="outlined"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="https://example.com/very-long-url-that-needs-shortening"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    fontSize: { xs: '1rem', md: '1.1rem' }
                  }
                }}
                InputProps={{
                  startAdornment: <Link sx={{ mr: 1, color: 'primary.main' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={shortenUrl}
                disabled={isLoading || !url.trim()}
                className={isLoading ? 'btn-pulse' : ''}
                sx={{
                  py: { xs: 1.2, md: 1.5 },
                  borderRadius: 2,
                  fontSize: { xs: '1rem', md: '1.1rem' },
                  fontWeight: 600,
                  background: 'linear-gradient(45deg, #667eea, #764ba2)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #5a6fd8, #6a4190)'
                  }
                }}
              >
                {isLoading ? (
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box className="loading-dots">Shortening</Box>
                  </Box>
                ) : (
                  'Shorten URL'
                )}
          </Button>
            </Grid>
          </Grid>

          {/* Result Section */}
          {shortUrl && (
            <Fade in={true} timeout={800}>
              <Box mt={4} p={3} sx={{ 
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                borderRadius: 2,
                border: '1px solid #e0e0e0'
              }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
                  ✨ Your shortened URL is ready!
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, textAlign: 'center' }}>
                  💡 Click on the shortened URL or the link icon to visit the destination page
                </Typography>
                <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                  <Box display="flex" alignItems="center" gap={1} sx={{ flex: 1, minWidth: { xs: 250, sm: 300 } }}>
                    <TextField
                      fullWidth
                      value={shortUrl}
                      variant="outlined"
                      size="small"
                      sx={{ 
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                          borderRadius: 2,
                          cursor: 'pointer',
                          '&:hover': {
                            backgroundColor: '#f8f9fa'
                          }
                        }
                      }}
                      InputProps={{
                        readOnly: true,
                        endAdornment: (
                          <IconButton 
                            onClick={() => copyToClipboard(shortUrl)}
                            color={copied ? "success" : "primary"}
                            className={copied ? 'success-checkmark' : ''}
                          >
                            {copied ? <CheckCircle /> : <ContentCopy />}
                          </IconButton>
                        )
                      }}
                      onClick={() => {
                        // Extract short code from the shortened URL
                        const shortCode = shortUrl.split('/').pop();
                        if (shortCode) {
                          // Navigate in same tab so router handles redirect
                          window.location.href = `/${shortCode}`;
                        }
                      }}
                      title="Click to visit this shortened URL"
                    />
                    <Link 
                      sx={{ 
                        color: '#667eea', 
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        '&:hover': { color: '#5a6fd8' }
                      }} 
                      title="Click to visit this shortened URL"
                      onClick={() => {
                        const shortCode = shortUrl.split('/').pop();
                        if (shortCode) {
                          window.location.href = `/${shortCode}`;
                        }
                      }}
                    />
                  </Box>
                  <Button
                    variant="outlined"
                    startIcon={<QrCode2 />}
                    sx={{ borderRadius: 2 }}
                  >
                    QR Code
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Analytics />}
                    sx={{ borderRadius: 2 }}
                  >
                    Analytics
                  </Button>
                </Box>
                
                {/* Test Redirect Button */}
                <Box mt={2} display="flex" justifyContent="center">
                  <Button
                    variant="contained"
                    startIcon={<Visibility />}
                    onClick={() => {
                      // Extract short code from the shortened URL
                      const shortCode = shortUrl.split('/').pop();
                      if (shortCode) {
                        // Navigate same tab
                        window.location.href = `/${shortCode}`;
                      }
                    }}
                    sx={{
                      background: 'linear-gradient(45deg, #43e97b, #38f9d7)',
                      '&:hover': {
                        background: 'linear-gradient(45deg, #3dd070, #32e6c4)'
                      }
                    }}
                  >
                    Test Redirect
                  </Button>
                </Box>
                
                {copied && (
                  <Typography variant="body2" color="success.main" sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CheckCircle fontSize="small" />
                    Copied to clipboard!
                  </Typography>
                )}
              </Box>
            </Fade>
          )}

          {/* Features */}
          
        </Paper>

        {/* Stats Section */}
        {false && (
          <Slide direction="up" in={true} timeout={800}>
            <Paper 
              elevation={8}
              className="hover-lift"
              sx={{ 
                mt: 4, 
                p: { xs: 2, md: 3 }, 
                borderRadius: 3,
                background: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#2c3e50' }}>
                  <TrendingUp sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Statistics
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setShowStats(true)}
                  sx={{ borderRadius: 2 }}
                >
                  View Details
                </Button>
              </Box>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                  <Box textAlign="center" p={2}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#667eea' }}>
                      {stats.totalUrls}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total URLs
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box textAlign="center" p={2}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#764ba2' }}>
                      {stats.totalClicks}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Clicks
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box textAlign="center" p={2}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#43e97b' }}>
                      {stats.averageClicks}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg. Clicks
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Slide>
        )}

        {/* History Section */}
        {urlHistory.length > 0 && (
          <Slide direction="up" in={true} timeout={1000}>
            <Paper 
              elevation={8}
              className="hover-lift"
              sx={{ 
                mt: 4, 
                p: { xs: 2, md: 3 }, 
                borderRadius: 3,
                background: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50', mb: 2 }}>
                <History sx={{ mr: 1, verticalAlign: 'middle' }} />
                Recent Shortened URLs
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, textAlign: 'center' }}>
                💡 Click on any shortened URL to visit the destination page
              </Typography>
              <Grid container spacing={2}>
                {urlHistory.map((entry) => (
                  <Grid item xs={12} key={entry.id}>
                    <Card variant="outlined" sx={{ borderRadius: 2 }} className="hover-lift">
                      <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                          <Box flex={1} minWidth={0}>
                            <Typography variant="body2" color="text.secondary" noWrap>
                              {entry.originalUrl}
                            </Typography>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography 
                                variant="body1" 
                                sx={{ 
                                  fontWeight: 500, 
                                  color: '#667eea',
                                  cursor: 'pointer',
                                  textDecoration: 'underline',
                                  '&:hover': {
                                    color: '#5a6fd8'
                                  }
                                }}
                                onClick={() => {
                                  // Extract short code and redirect
                                  const shortCode = entry.shortCode;
                                  if (shortCode) {
                                    // Navigate in same tab to router
                                    window.location.href = `/${shortCode}`;
                                  }
                                }}
                                title="Click to visit this shortened URL"
                              >
                                {entry.shortUrl}
                              </Typography>
                              <Link 
                                sx={{ 
                                  color: '#667eea', 
                                  fontSize: '1rem',
                                  cursor: 'pointer',
                                  '&:hover': { color: '#5a6fd8' }
                                }} 
                                title="Click to visit this shortened URL"
                                onClick={() => {
                                  const shortCode = entry.shortCode;
                                  if (shortCode) {
                                    window.location.href = `/${shortCode}`;
                                  }
                                }}
                              />
                            </Box>
                            <Box display="flex" alignItems="center" gap={1} mt={1} flexWrap="wrap">
                              <Chip 
                                label={entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : entry.timestamp} 
                                size="small" 
                                variant="outlined"
                                sx={{ fontSize: '0.75rem' }}
                              />
                              <Chip 
                                label={`${entry.clicks || 0} clicks`} 
                                size="small" 
                                color="primary"
                                sx={{ fontSize: '0.75rem' }}
                              />
                            </Box>
                          </Box>
                          <Box display="flex" gap={1}>
                            <IconButton 
                              size="small" 
                              onClick={() => copyToClipboard(entry.shortUrl)}
                              color="primary"
                              title="Copy URL"
                            >
                              <ContentCopy />
                            </IconButton>
                            <IconButton 
                              size="small" 
                              onClick={() => testRedirect(entry.shortCode)}
                              color="secondary"
                              title="Test Redirect"
                            >
                              <Visibility />
                            </IconButton>
                            <IconButton 
                              size="small" 
                              onClick={() => deleteUrl(entry.shortCode)}
                              color="error"
                              title="Delete URL"
                            >
                              <Delete />
                            </IconButton>
                          </Box>
                        </Box>
        </CardContent>
      </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Slide>
        )}
      </Container>

      {/* Stats Dialog */}
      <Dialog 
        open={showStats} 
        onClose={() => setShowStats(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <TrendingUp color="primary" />
            Detailed Statistics
          </Box>
        </DialogTitle>
        <DialogContent>
          <List>
            <ListItem>
              <ListItemText 
                primary="Total URLs Created"
                secondary={stats.totalUrls}
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Total Clicks"
                secondary={stats.totalClicks}
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Average Clicks per URL"
                secondary={stats.averageClicks}
              />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowStats(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setError('')} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar 
        open={!!success} 
        autoHideDuration={4000} 
        onClose={() => setSuccess('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setSuccess('')} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}