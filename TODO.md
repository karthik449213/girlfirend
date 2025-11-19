# TODO: Simplify Expo Project and Set Up Home/Chat Screens

## Step 1: Delete Template Files
- [ ] Remove the entire app/(tabs)/ folder
- [ ] Remove app/modal.tsx
- [ ] Remove unused components: hello-wave.tsx, parallax-scroll-view.tsx, external-link.tsx, haptic-tab.tsx, ui/collapsible.tsx, ui/icon-symbol.ios.tsx, ui/icon-symbol.tsx

## Step 2: Create New Screens
- [ ] Create app/index.tsx (Home screen with button to navigate to /chat)
- [ ] Create app/chat.tsx (Chat placeholder screen)

## Step 3: Edit Layout
- [ ] Update app/_layout.tsx to Stack navigation with headers disabled for index and chat screens

## Step 4: Test Project
- [ ] Run `npx expo start` to start the project
- [ ] Test navigation from Home to Chat
- [ ] Confirm screens load without errors
