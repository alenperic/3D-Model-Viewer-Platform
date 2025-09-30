# Network Access Setup Guide

This guide helps you enable network access to your 3D Model Viewer from other computers.

## Quick Fix Applied

The server has been updated to bind to `0.0.0.0` instead of `localhost`, allowing network connections.

## Step 1: Get Your IP Address

Find your server's IP address:

```bash
# Linux/macOS
ip addr show | grep inet
# OR
hostname -I

# Windows
ipconfig
```

## Step 2: Check Firewall Settings

### Linux (Ubuntu/Debian)
```bash
# Check if ufw is active
sudo ufw status

# Allow port 3001 for development
sudo ufw allow 3001

# Allow port 80 for production (nginx)
sudo ufw allow 80
sudo ufw allow 443
```

### CentOS/RHEL/Fedora
```bash
# Check firewall status
sudo firewall-cmd --state

# Allow ports
sudo firewall-cmd --permanent --add-port=3001/tcp
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=443/tcp
sudo firewall-cmd --reload
```

### Windows
1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Create new "Inbound Rule"
4. Select "Port" → "TCP" → Add ports: 3001, 80, 443
5. Allow the connection

## Step 3: Restart the Application

### Development Mode
```bash
cd 3d-rendering-website
npm start
```

### Production Mode (Docker)
```bash
cd 3d-rendering-website
docker-compose down
docker-compose up -d
```

## Step 4: Test Network Access

From another computer on the network, try:

**Development:**
- `http://[SERVER_IP]:3001`

**Production:**
- `http://[SERVER_IP]`

Example: `http://192.168.1.100:3001`

## Troubleshooting

### Issue: "Connection refused"
- Check if the server is running: `ps aux | grep node`
- Verify the port is open: `netstat -tlnp | grep :3001`
- Check firewall rules

### Issue: "Timeout" or no response
- Confirm firewall allows the ports
- Check router settings (if accessing from different subnet)
- Verify server binding: should show `0.0.0.0:3001` not `127.0.0.1:3001`

### Issue: Page loads but uploads fail
- Large file uploads may timeout
- Check nginx configuration
- Verify upload directory permissions

## Network Commands for Diagnostics

```bash
# Check what's listening on ports
sudo netstat -tlnp | grep -E ':(3001|80|443)'

# Test port accessibility from server
curl -I http://localhost:3001

# Check server logs
docker-compose logs app
docker-compose logs nginx

# Test from another machine
telnet [SERVER_IP] 3001
```

## Security Considerations

When exposing the service to the network:

1. **Use HTTPS in production** (configure SSL certificates)
2. **Implement authentication** if needed
3. **Limit upload file sizes** (already configured: 50MB)
4. **Monitor access logs** for suspicious activity
5. **Keep the server updated**
6. **Use VPN** for remote access instead of exposing to internet

## Router Configuration (If Needed)

If accessing from outside your local network:

1. Log into your router admin panel
2. Set up Port Forwarding:
   - External Port: 80 → Internal IP: [SERVER_IP] Port: 80
   - External Port: 3001 → Internal IP: [SERVER_IP] Port: 3001
3. **Warning**: Only do this for testing; use proper security for production

## Production Deployment Notes

For production environments:

1. Use a reverse proxy (nginx already configured)
2. Set up SSL certificates (Let's Encrypt recommended)
3. Configure proper domain names
4. Use environment-specific configurations
5. Set up monitoring and logging
6. Implement backup strategies

## Quick Test Script

Save this as `test_network.sh`:

```bash
#!/bin/bash
echo "Testing network connectivity..."
SERVER_IP=$(hostname -I | awk '{print $1}')
echo "Server IP: $SERVER_IP"

echo "Testing port 3001..."
curl -s -o /dev/null -w "%{http_code}" http://$SERVER_IP:3001 || echo "Port 3001 not accessible"

echo "Testing port 80..."
curl -s -o /dev/null -w "%{http_code}" http://$SERVER_IP:80 || echo "Port 80 not accessible"

echo "Checking listening ports..."
netstat -tlnp | grep -E ':(3001|80)' || echo "No services listening on expected ports"
```

Run with: `chmod +x test_network.sh && ./test_network.sh`