import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api, { getError } from '../api.js';

// Security scans the visitor's QR code here.
// First scan = check-in, second scan = check-out.
function Scanner() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [manualCode, setManualCode] = useState('');

  // used to stop the same QR from being scanned many times in a row
  const lastScan = useRef({ code: '', time: 0 });

  async function sendCode(code) {
    setError('');
    setResult(null);
    try {
      const res = await api.post('/checks/scan', { passCode: code });
      setResult(res.data);
    } catch (err) {
      setError(getError(err));
    }
  }

  useEffect(function () {
    const scanner = new Html5QrcodeScanner('reader', { fps: 10, qrbox: 220 }, false);

    function onScanSuccess(text) {
      const now = Date.now();
      // ignore if the same code was scanned in the last 5 seconds
      if (text === lastScan.current.code && now - lastScan.current.time < 5000) {
        return;
      }
      lastScan.current = { code: text, time: now };
      sendCode(text);
    }

    scanner.render(onScanSuccess, function () {
      // scan errors happen every frame when no QR is visible, so ignore them
    });

    // stop the camera when we leave the page
    return function () {
      scanner.clear().catch(function () {});
    };
  }, []);

  function handleManual(e) {
    e.preventDefault();
    if (manualCode.trim()) {
      sendCode(manualCode);
      setManualCode('');
    }
  }

  return (
    <div>
      <h1>QR Scanner - Check In / Check Out</h1>

      <div className="grid-2">
        <div className="card">
          <h3>Scan with camera</h3>
          <div id="reader"></div>
          <p className="muted">Allow camera permission in the browser. Camera works on localhost or https.</p>
        </div>

        <div>
          <div className="card">
            <h3>Or type the pass code</h3>
            <form onSubmit={handleManual}>
              <input placeholder="Example: VP-DEMO000001" value={manualCode} onChange={(e) => setManualCode(e.target.value)} />
              <br />
              <br />
              <button className="btn" type="submit">Submit Code</button>
            </form>
          </div>

          <div className="card">
            <h3>Result</h3>
            {!result && !error && <p className="muted">Waiting for a scan...</p>}
            {error && <div className="error">{error}</div>}
            {result && (
              <div className={result.type === 'in' ? 'success' : 'success'}>
                <h3 style={{ margin: 0 }}>{result.message}</h3>
                <p>
                  Visitor: <b>{result.visitor.name}</b>
                  <br />
                  Company: {result.visitor.company || '-'}
                  <br />
                  Host: {result.host}
                  <br />
                  Time: {new Date(result.time).toLocaleString()}
                </p>
                {result.visitor.photo && <img className="avatar-big" src={'/uploads/' + result.visitor.photo} alt="visitor" />}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Scanner;
