import Foundation
import UIKit
import Capacitor
import GoogleSignIn

@objc(TourneyAuthPlugin)
public class TourneyAuthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TourneyAuthPlugin"
    public let jsName = "TourneyAuth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "signOut", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "support", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getLayoutInsets", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setThemeMode", returnType: CAPPluginReturnPromise)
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

    @objc func getLayoutInsets(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let web=self.bridge?.webView,let window=web.window else {call.reject("Layout unavailable");return}
            window.layoutIfNeeded();let safe=web.safeAreaInsets
            call.resolve(["top":safe.top,"right":safe.right,"bottom":safe.bottom,"left":safe.left])
        }
    }
    @objc func setThemeMode(_ call: CAPPluginCall) {
        guard let mode=call.getString("mode"),["light","dark","system"].contains(mode) else {call.reject("Invalid theme");return}
        DispatchQueue.main.async {
            UserDefaults.standard.set(mode,forKey:"tourneyThemeMode")
            let dark=mode == "dark" || mode == "system" && self.bridge?.viewController?.traitCollection.userInterfaceStyle == .dark
            let color=dark ? UIColor(red:34/255,green:34/255,blue:37/255,alpha:1) : .white
            self.bridge?.viewController?.view.backgroundColor=color
            self.bridge?.webView?.backgroundColor=color
            self.bridge?.webView?.scrollView.backgroundColor=color
            call.resolve()
        }
    }
    @objc func support(_ call: CAPPluginCall) {
        let action=call.getString("action") ?? ""
        guard ["rate","store","feedback"].contains(action) else {call.reject("Unsupported action");return}
        if action == "feedback" {openSupportURL(URL(string:"mailto:hanguyen7286@gmail.com?subject=Tourney")!,call:call);return}
        lookupStoreID(country:"vn") { id in
            guard let id=id else {call.reject("App Store listing unavailable");return}
            self.openSupportURL(URL(string:"https://apps.apple.com/app/id\(id)"+(action == "rate" ? "?action=write-review" : ""))!,call:call)
        }
    }
    private func openSupportURL(_ url:URL,call:CAPPluginCall) {
        DispatchQueue.main.async {UIApplication.shared.open(url,options:[:]) {opened in if opened {call.resolve()} else {call.reject("Could not open application")}}}
    }
    private func lookupStoreID(country:String,completion:@escaping(Int?)->Void) {
        guard let bundle=Bundle.main.bundleIdentifier,let url=URL(string:"https://itunes.apple.com/lookup?bundleId=\(bundle)&country=\(country)") else {completion(nil);return}
        var request=URLRequest(url:url);request.timeoutInterval=10
        URLSession.shared.dataTask(with:request) {data,_,_ in
            let json=data.flatMap{try? JSONSerialization.jsonObject(with:$0)} as? [String:Any]
            let results=json?["results"] as? [[String:Any]]
            let id=results?.first(where:{$0["bundleId"] as? String == bundle})?["trackId"] as? Int
            if id == nil && country == "vn" {self.lookupStoreID(country:"us",completion:completion)} else {completion(id)}
        }.resume()
    }

    @objc func signOut(_ call: CAPPluginCall) {
        DispatchQueue.main.async { GIDSignIn.sharedInstance.signOut(); call.resolve() }
    }
}
