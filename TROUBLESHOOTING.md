# Fixing Browser Frame Loading Issues

## 🔍 Issue Analysis
The error "Unsafe attempt to load URL http://localhost:5173/ from frame with URL chrome-error://chromewebdata/" indicates a browser security restriction when loading the React app in a frame context.

## ✅ Status Check
- ✅ Frontend server: `http://localhost:5173` (Running)
- ✅ Backend server: `http://localhost:8080` (Running)
- ✅ Database migration V7: Applied successfully (download_limit now required)
- ✅ CORS configuration: Properly configured
- ✅ Security headers: Added frame options and security policies

## 🚀 Server Startup Commands

### Start Backend (from `c:/clayora-project/backend/`)
```bash
mvn spring-boot:run
```

### Start Frontend (from `c:/clayora-project/frontend/`)
```bash
npm run dev
```

## 🛠️ Troubleshooting Steps

### 1. **Direct URL Access Test**
- Open browser and navigate directly to: `http://localhost:5173`
- This should work without frame loading errors

### 2. **Clear Browser State**
```bash
# Clear all browser data for localhost:5173:
# - Cookies
# - Local Storage
# - Session Storage
# - Cache
```

### 3. **Browser Extensions**
- Disable all browser extensions temporarily
- Test in incognito/private mode
- Try a different browser (Firefox, Edge, Safari)

### 4. **Port Conflicts**
Check if ports are in use:
```bash
# Check port 5173 (frontend)
netstat -ano | grep :5173

# Check port 8080 (backend)
netstat -ano | grep :8080

# Kill conflicting processes if needed
taskkill //F //PID <process_id>
```

### 5. **Dev Tools Context**
If you're seeing this error in Chrome DevTools:
- Close all DevTools panels
- Restart the browser
- Open the app in a new tab first, then open DevTools

### 6. **Network Proxy Issues**
- Check if you're behind a corporate firewall
- Disable VPN temporarily
- Check proxy settings in browser

## 🔧 Configuration Updates Applied

### Backend Security (`SecurityConfig.java`)
Added enhanced security headers:
```java
.headers(headers -> headers
    .frameOptions(frame -> frame.sameOrigin())
    .contentTypeOptions(Customizer.withDefaults())
    .httpStrictTransportSecurity(hsts -> hsts.disable()))
```

### Frontend Server (`vite.config.js`)
Enhanced proxy configuration:
```javascript
server: {
    host: '0.0.0.0', // Allow external connections
    strictPort: true, // Fail if port is already in use
    proxy: {
        '/api': {
            target: 'http://localhost:8080',
            changeOrigin: true,
            secure: false
        }
    }
}
```

## 🏆 Success Verification

### Test API Connection
```bash
# Frontend health check
curl -I http://localhost:5173

# Backend API test (should return 403 - secured endpoint)
curl -I http://localhost:5173/api/products

# Direct backend test
curl -I http://localhost:8080/api/products
```

### Test Frontend App
1. Navigate to `http://localhost:5173`
2. Check browser console for any errors
3. Verify that the app loads without frame restrictions
4. Test login/register functionality
5. Verify API calls work through browser Network tab

## 📚 Additional Resources

### If Issues Persist:
1. **Check Windows Firewall**: Ensure ports 5173 and 8080 are allowed
2. **Antivirus Software**: Temporarily disable to test
3. **DNS Issues**: Try `127.0.0.1:5173` instead of `localhost:5173`
4. **Browser Console**: Check for specific error messages and stack traces

### Production Deployment:
- Remove `host: '0.0.0.0'` from Vite config
- Enable HSTS in Spring Security
- Update CORS origins to production domains
- Use HTTPS for all communications

## 🎯 Current Status
All servers are running correctly and the application should be accessible at `http://localhost:5173` without frame loading restrictions.