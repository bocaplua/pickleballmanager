import Foundation
import Capacitor
import GoogleSignIn

@objc(TourneyAuthPlugin)
public class TourneyAuthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TourneyAuthPlugin"
    public let jsName = "TourneyAuth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "signOut", returnType: CAPPluginReturnPromise)
    ]
    private var pending = false

    @objc func signIn(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard !self.pending else { call.reject("Google sign-in is already in progress."); return }
            guard let path = Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist"),
                  let config = NSDictionary(contentsOfFile: path),
                  config["BUNDLE_ID"] as? String == Bundle.main.bundleIdentifier,
                  let clientID = config["CLIENT_ID"] as? String,
                  let serverID = Bundle.main.object(forInfoDictionaryKey: "GIDServerClientID") as? String,
                  let controller = self.bridge?.viewController else {
                call.reject("Google sign-in is not configured for this iOS app."); return
            }
            self.pending = true
            GIDSignIn.sharedInstance.configuration = GIDConfiguration(clientID: clientID, serverClientID: serverID)
            GIDSignIn.sharedInstance.signIn(withPresenting: controller) { result, error in
                self.pending = false
                if let error = error as NSError? {
                    call.reject(error.localizedDescription)
                    return
                }
                guard let token = result?.user.idToken?.tokenString else {
                    call.reject("Google did not return an ID token."); return
                }
                // Never log credentials. The existing Firebase JS SDK owns the session.
                call.resolve(["idToken": token])
            }
        }
    }

    @objc func signOut(_ call: CAPPluginCall) {
        DispatchQueue.main.async { GIDSignIn.sharedInstance.signOut(); call.resolve() }
    }
}
