#import <RCTAppDelegate.h>
#import <UIKit/UIKit.h>
#import <Expo/Expo.h>
#import <UserNotifications/UserNotifications.h> // ⬅️ Add this if not already present

@interface AppDelegate : EXAppDelegateWrapper <UNUserNotificationCenterDelegate>

@end
