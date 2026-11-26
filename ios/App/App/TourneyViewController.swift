import Capacitor
import UIKit

class TourneyViewController: CAPBridgeViewController {
    private var keyboardObserver:NSObjectProtocol?
    override func viewDidLoad() {
        super.viewDidLoad()
        let mode=UserDefaults.standard.string(forKey:"tourneyThemeMode") ?? "system"
        let dark=mode == "dark" || mode == "system" && traitCollection.userInterfaceStyle == .dark
        view.backgroundColor=dark ? UIColor(red:34/255,green:34/255,blue:37/255,alpha:1) : .white
    }
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TourneyAuthPlugin())
        webView?.scrollView.bounces=false
        webView?.scrollView.contentInsetAdjustmentBehavior = .never
        keyboardObserver=NotificationCenter.default.addObserver(forName:UIResponder.keyboardWillChangeFrameNotification,object:nil,queue:.main) { [weak self] notification in
            guard let web=self?.webView,let frame=notification.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect else {return}
            let windowFrame=web.window?.convert(frame,from:nil) ?? frame
            let local=web.convert(windowFrame,from:web.window)
            let payload:[String:Double]=["bottom":Double(max(0,min(web.bounds.height,local.minY))),"width":Double(web.bounds.width),"duration":notification.userInfo?[UIResponder.keyboardAnimationDurationUserInfoKey] as? Double ?? 0.25,"curve":notification.userInfo?[UIResponder.keyboardAnimationCurveUserInfoKey] as? Double ?? 7,"startedAt":Date().timeIntervalSince1970*1000]
            if let data=try? JSONSerialization.data(withJSONObject:payload),let json=String(data:data,encoding:.utf8){web.evaluateJavaScript("window.dispatchEvent(new CustomEvent('tourney:keyboard-frame',{detail:"+json+"}))",completionHandler:nil)}
        }
    }
    override func viewSafeAreaInsetsDidChange(){super.viewSafeAreaInsetsDidChange();webView?.evaluateJavaScript("window.tourneyRefreshInsets?.()",completionHandler:nil)}
    deinit {if let observer=keyboardObserver {NotificationCenter.default.removeObserver(observer)}}
}
