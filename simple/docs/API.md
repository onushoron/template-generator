# API Documentation

## Main Process API

### Window Management
- `createWindow()` - Creates the main application window


## IPC API

### Exposed APIs
- `electronAPI.ping()` - Test IPC communication
  - Returns: `Promise<'pong'>`

### Adding New IPC Handlers

1. Add handler in `src/main/index.ts`:
```typescript
ipcMain.handle('myHandler', async (event, arg) => {
  // Handle request
  return result;
});
```

2. Expose in `src/preload/index.ts`:
```typescript
contextBridge.exposeInMainWorld('electronAPI', {
  myMethod: (arg) => ipcRenderer.invoke('myHandler', arg)
});
```

3. Use in renderer:
```typescript
const result = await window.electronAPI.myMethod(arg);
```


## Build API

### Scripts
- `npm run build` - Build TypeScript sources
- `npm run build:all` - Build for all platforms
- `npm run build:<platform>` - Build for specific platform

### Custom Build Targets
Edit `scripts/build-<platform>.js` to customize build configuration.