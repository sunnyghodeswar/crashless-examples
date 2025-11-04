# Linking Crashless for Local Development

This guide explains how to use the local development version of `crashless` in the examples repository without publishing to npm.

## Method 1: npm link (Recommended for Development)

This creates a symbolic link to your local crashless package.

### Setup

1. **Link the main crashless project:**
   ```bash
   cd /Users/sunnyg/dev/crashless
   npm link
   ```

2. **Link in examples repository:**
   ```bash
   cd /Users/sunnyg/dev/crashless-examples
   npm link crashless
   ```

### Verify

The symlink should be created:
```bash
ls -la node_modules/crashless
# Should show: lrwxr-xr-x ... node_modules/crashless -> ../../crashless
```

### Usage

Now all examples will use your local crashless development version:
```bash
npm run example:one-liner
```

### Unlink (if needed)

```bash
cd /Users/sunnyg/dev/crashless-examples
npm unlink crashless
npm install  # Reinstall from npm
```

## Method 2: File Path (Alternative)

You can also use a direct file path in `package.json`:

```json
{
  "dependencies": {
    "crashless": "file:../crashless"
  }
}
```

Then run:
```bash
npm install
```

## Current Status

✅ **npm link is active** - Examples are using the local crashless development version.

Any changes to `/Users/sunnyg/dev/crashless/src/` will be immediately reflected in examples.

