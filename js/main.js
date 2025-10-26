/*
 Platform.js <https://mths.be/platform>
 Copyright 2014-2018 Benjamin Tan <https://bnjmnt4n.now.sh/>
 Copyright 2011-2013 John-David Dalton
 Available under MIT license <https://mths.be/mit>
*/
"undefined" == typeof _pio && (_pio = {});
(function() {
    _pio.channel = function() {};
    _pio.channel.prototype.call = function(a, d, b, e, c) {
        var f = "undefined" != typeof PLAYERIO_API_HOST ? PLAYERIO_API_HOST : (PlayerIO.useSecureApiRequests ? "https" : "http") + "://api.playerio.com/json/",
            g = new XMLHttpRequest;
        "withCredentials" in g ? g.open("post", f, !0) : "undefined" != typeof XDomainRequest ? (g = new XDomainRequest, g.open("post", f)) : g = new _pio.flashWebRequest("post", f);
        var h = Error();
        null != g ? (g.send("[" + a + "|" + (this.token || "") + "]" + JSON.stringify(d)), g.onload = function() {
            var l =
                null;
            try {
                var k = g.response || g.responseText;
                if ("[" == k[0]) {
                    var m = k.indexOf("]");
                    this.token = k.substring(1, m);
                    k = k.substring(m + 1)
                }
                l = JSON.parse(k)
            } catch (p) {
                _pio.handleError(h, e, PlayerIOErrorCode.GeneralError, "Error decoding response from webservice: " + p);
                return
            }
            if ("undefined" == typeof l.errorcode && "undefined" == typeof l.message) {
                k = l;
                if (c) try {
                    k = c(l)
                } catch (p) {
                    _pio.handleError(h, e, PlayerIOErrorCode.GeneralError, p.message)
                }
                b && b(k)
            } else _pio.handleError(h, e, l.errorcode, l.message)
        }, g.onerror = function(l) {
            _pio.handleError(h,
                e, PlayerIOErrorCode.GeneralError, "Error talking to webservice: " + JSON.stringify(l))
        }) : _pio.handleError(h, e, PlayerIOErrorCode.GeneralError, "Need to implement flash calling")
    };
    _pio.runCallback = function(a, d, b) {
        try {
            a && a(d)
        } catch (e) {
            a = "Unhandled error in callback: " + e.message, a = a + "\nStack:\n" + (e.stack || e.stacktrace || e.StackTrace), b && (a = a + "\nCallsite stack:\n" + (b.stack || b.stacktrace || b.StackTrace)), console.log(a)
        }
    };
    _pio.handleError = function(a, d, b, e) {
        b = _pio.error(b, e);
        a && (a.stack && (b.stack = a.stack), a.stacktrace &&
            (b.stacktrace = a.stacktrace), a.StackTrace && (b.StackTrace = a.StackTrace));
        d ? _pio.runCallback(d, b, a) : "undefined" != typeof console ? console.log("No error callback specified for: " + b.code + ": " + b.message + "\n" + (b.stack || b.stacktrace || b.StackTrace)) : alert("No error callback specified for: " + b.code + ": " + b.message + "\n" + (b.stack || b.stacktrace || b.StackTrace))
    };
    _pio.error = function(a, d) {
        1 == arguments.length && (d = a, a = PlayerIOErrorCode.GeneralError);
        "number" == typeof a && (a = PlayerIOErrorCode.codes[a]);
        if ("string" != typeof a) throw console.log(a,
            d, Error().stack), "Code must be a string!";
        var b = Error();
        return new PlayerIOError(a, d, b.stack || b.stacktrace || b.StackTrace)
    };
    _pio.debugLog = function(a) {
        "undefined" != typeof console && console.log(a)
    };
    _pio.convertToKVArray = function(a) {
        var d = [];
        if (a)
            for (var b in a) d.push({
                key: "" + b,
                value: "" + a[b]
            });
        return d
    };
    _pio.convertFromKVArray = function(a) {
        var d = {};
        if (a && a.length)
            for (var b in a) d[a[b].key] = a[b].value;
        return d
    };
    _pio.convertToSegmentArray = function(a) {
        var d = [];
        if (a)
            for (var b in a) d.push(b + ":" + a[b]);
        return d
    }
})();
PlayerIO = {
    useSecureApiRequests: !1,
    authenticate: function(a, d, b, e, c, f) {
        if ("auto" == b.publishingnetworklogin) "undefined" == typeof window.PublishingNetwork ? f(new PlayerIOError(PlayerIOErrorCode.GeneralError, "Could not find the PublishingNetwork object on the current page. Did you include the PublishingNetwork.js script?")) : PublishingNetwork.dialog("login", {
            gameId: a,
            connectionId: d,
            __use_usertoken__: !0
        }, function(h) {
            h.error ? f(new PlayerIOError(PlayerIOErrorCode.GeneralError, h.error)) : "undefined" == typeof h.userToken ?
                f(new PlayerIOError(PlayerIOErrorCode.GeneralError, "Missing userToken value in result, but no error message given.")) : PlayerIO.authenticate(a, d, {
                    userToken: h.userToken
                }, e, c, f)
        });
        else {
            var g = new _pio.channel;
            g.authenticate(a, d, _pio.convertToKVArray(b), _pio.convertToSegmentArray(e), "javascript", _pio.convertToKVArray({}), null, c, f, function(h) {
                g.token = h.token;
                return new _pio.client(g, a, h.gamefsredirectmap, h.userid)
            })
        }
    },
    quickConnect: null,
    gameFS: function(a) {
        return new _pio.gameFS(a)
    }
};
var JSON;
JSON || (JSON = {});
(function() {
    function a(k) {
        return 10 > k ? "0" + k : k
    }

    function d(k) {
        c.lastIndex = 0;
        return c.test(k) ? '"' + k.replace(c, function(m) {
            var p = h[m];
            return "string" === typeof p ? p : "\\u" + ("0000" + m.charCodeAt(0).toString(16)).slice(-4)
        }) + '"' : '"' + k + '"'
    }

    function b(k, m) {
        var p, n = f,
            r = m[k];
        r && "object" === typeof r && "function" === typeof r.toJSON && (r = r.toJSON(k));
        "function" === typeof l && (r = l.call(m, k, r));
        switch (typeof r) {
            case "string":
                return d(r);
            case "number":
                return isFinite(r) ? String(r) : "null";
            case "boolean":
            case "null":
                return String(r);
            case "object":
                if (!r) return "null";
                f += g;
                var z = [];
                if ("[object Array]" === Object.prototype.toString.apply(r)) {
                    var w = r.length;
                    for (p = 0; p < w; p += 1) z[p] = b(p, r) || "null";
                    var v = 0 === z.length ? "[]" : f ? "[\n" + f + z.join(",\n" + f) + "\n" + n + "]" : "[" + z.join(",") + "]";
                    f = n;
                    return v
                }
                if (l && "object" === typeof l)
                    for (w = l.length, p = 0; p < w; p += 1) {
                        if ("string" === typeof l[p]) {
                            var B = l[p];
                            (v = b(B, r)) && z.push(d(B) + (f ? ": " : ":") + v)
                        }
                    } else
                        for (B in r) Object.prototype.hasOwnProperty.call(r, B) && (v = b(B, r)) && z.push(d(B) + (f ? ": " : ":") + v);
                v = 0 === z.length ? "{}" : f ? "{\n" + f + z.join(",\n" + f) + "\n" +
                    n + "}" : "{" + z.join(",") + "}";
                f = n;
                return v
        }
    }
    "function" !== typeof Date.prototype.toJSON && (Date.prototype.toJSON = function(k) {
        return isFinite(this.valueOf()) ? this.getUTCFullYear() + "-" + a(this.getUTCMonth() + 1) + "-" + a(this.getUTCDate()) + "T" + a(this.getUTCHours()) + ":" + a(this.getUTCMinutes()) + ":" + a(this.getUTCSeconds()) + "Z" : null
    }, String.prototype.toJSON = Number.prototype.toJSON = Boolean.prototype.toJSON = function(k) {
        return this.valueOf()
    });
    var e = /[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,
        c = /[\\"\x00-\x1f\x7f-\x9f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,
        f, g, h = {
            "\b": "\\b",
            "\t": "\\t",
            "\n": "\\n",
            "\f": "\\f",
            "\r": "\\r",
            '"': '\\"',
            "\\": "\\\\"
        },
        l;
    "function" !== typeof JSON.stringify && (JSON.stringify = function(k, m, p) {
        var n;
        g = f = "";
        if ("number" === typeof p)
            for (n = 0; n < p; n += 1) g += " ";
        else "string" === typeof p && (g = p);
        if ((l = m) && "function" !== typeof m && ("object" !== typeof m || "number" !== typeof m.length)) throw Error("JSON.stringify");
        return b("", {
            "": k
        })
    });
    "function" !== typeof JSON.parse && (JSON.parse = function(k, m) {
        function p(r, z) {
            var w, v = r[z];
            if (v && "object" === typeof v)
                for (w in v)
                    if (Object.prototype.hasOwnProperty.call(v, w)) {
                        var B = p(v, w);
                        void 0 !== B ? v[w] = B : delete v[w]
                    }
            return m.call(r, z, v)
        }
        k = String(k);
        e.lastIndex = 0;
        e.test(k) && (k = k.replace(e, function(r) {
            return "\\u" + ("0000" + r.charCodeAt(0).toString(16)).slice(-4)
        }));
        if (/^[\],:{}\s]*$/.test(k.replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g, "@").replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g,
                "]").replace(/(?:^|:|,)(?:\s*\[)+/g, ""))) {
            var n = eval("(" + k + ")");
            return "function" === typeof m ? p({
                "": n
            }, "") : n
        }
        throw new SyntaxError("JSON.parse");
    })
})();
(function() {
    function a(h) {
        if (null != c) h(c);
        else if (f) h(null);
        else if (null == g) {
            g = [h];
            var l = setInterval(function() {
                var m = d();
                null != m && k(m)
            }, 50);
            setTimeout(function() {
                null == c && k(null)
            }, 3E4);
            var k = function(m) {
                c = m;
                f = null == m;
                clearInterval(l);
                for (var p = 0; p != g.length; p++) g[p](m)
            }
        } else g.push(h)
    }

    function d() {
        var h = '<object classid="clsid:D27CDB6E-AE6D-11cf-96B8-444553540000" width="10" height="10" style="$style$" id="$id$">\t<param name="movie" value="$src$" />\t<param name="allowNetworking" value="all" />\t<param name="allowScriptAccess" value="always" />\t\x3c!--[if !IE]>--\x3e\t<object type="application/x-shockwave-flash" data="$src$" width="10" height="10" style="$style$">\t\t<param name="allowNetworking" value="all" />\t\t<param name="allowScriptAccess" value="always" />\t</object>\t\x3c!--<![endif]--\x3e</object>'.replace(/\$id\$/gi, "__pio_flashfallback__");
        h = h.replace(/\$src\$/gi, "http://192.168.30.154/html5client/FlashFallback/bin-debug/FlashFallback.swf");
        h = h.replace(/\$style\$/gi, "width:10px;height:10px");
        var l = document.getElementById("containerId");
        if (!l) {
            var k = document.createElement("div");
            k.setAttribute("id", l);
            k.setAttribute("style", "position:absolute;top:-20px;left:-20px");
            k.innerHTML = h;
            try {
                document.body.appendChild(k)
            } catch (m) {}
        }
        h = function(m) {
            m = document.getElementsByTagName(m);
            for (var p = 0; p != m.length; p++)
                if (m[p].ping && "pong" == m[p].ping()) return m[p]
        };
        return h("embed") || h("object")
    }
    var b = {},
        e = 0;
    __pio_flashfallback_callback__ = function() {
        var h = b[arguments[0]];
        if (h) {
            for (var l = [], k = 1; k != arguments.length; k++) l[k - 1] = arguments[k];
            h.apply(null, l)
        }
    };
    _pio.flashWebRequest = function(h, l) {
        var k = this;
        this.response = null;
        this.onload = function() {};
        this.onerror = function() {};
        this.send = function(m) {
            a(function(p) {
                if (null == p) k.onerror("Browser does not support Cross-Origin (CORS) webrequest or Flash as a fallback method");
                else {
                    var n = "cb" + e++;
                    b[n] = function(r, z) {
                        delete b[n];
                        if (r) k.response = z, k.onload();
                        else k.onerror(z)
                    };
                    p.webrequest(n, h, l, m)
                }
            })
        }
    };
    _pio.flashSocketConnection = function(h, l, k, m, p) {
        var n = "cb" + e++,
            r = this,
            z = new _pio.messageSerializer,
            w = !1,
            v = !1,
            B = setTimeout(function() {
                w || (w = !0, k(!1, "Connect attempt timed out"))
            }, l);
        this.disconnect = function() {
            console.log("... this shouldn't happen")
        };
        this.sendMessage = function(u) {
            console.log("... send msg. this shouldn't happen")
        };
        a(function(u) {
            null == u ? (w = !0, k(!1, "Browser does not support WebSocket connections and the Flash fallback failed.")) :
                (b[n] = function(x, q) {
                    switch (x) {
                        case "onopen":
                            w || (clearTimeout(B), v = w = !0, u.socketSend(n, [0]), k(v));
                            break;
                        case "onclose":
                            r.disconnect();
                            break;
                        case "onerror":
                            r.disconnect();
                            break;
                        case "onmessage":
                            p(z.deserializeMessage(q, 0, q.length))
                    }
                }, r.disconnect = function() {
                    if (v) {
                        v = !1;
                        m();
                        try {
                            u.socketClose(n)
                        } catch (x) {
                            _pio.debugLog(x)
                        }
                    }
                }, r.sendMessage = function(x) {
                    x = z.serializeMessage(x);
                    u.socketSend(n, x)
                }, u.socketConnection(n, h))
        })
    };
    _pio.isFlashFallbackEnabled = function(h) {
        a(function(l) {
            h(null != l)
        })
    };
    var c = null,
        f = !1,
        g = null
})();
(function() {
    var a = _pio.channel.prototype;
    a.connect = function(d, b, e, c, f, g, h, l, k, m, p) {
        this.call(10, {
            gameid: d,
            connectionid: b,
            userid: e,
            auth: c,
            partnerid: f,
            playerinsightsegments: g,
            clientapi: h,
            clientinfo: l
        }, k, m, p)
    };
    _pio.ApiSecurityRule = {
        RespectClientSetting: 0,
        UseHttp: 1,
        UseHttps: 2
    };
    a.authenticate = function(d, b, e, c, f, g, h, l, k, m) {
        this.call(13, {
            gameid: d,
            connectionid: b,
            authenticationarguments: e,
            playerinsightsegments: c,
            clientapi: f,
            clientinfo: g,
            playcodes: h
        }, l, k, m)
    };
    a.createRoom = function(d, b, e, c, f, g, h, l) {
        this.call(21, {
            roomid: d,
            roomtype: b,
            visible: e,
            roomdata: c,
            isdevroom: f
        }, g, h, l)
    };
    a.joinRoom = function(d, b, e, c, f, g, h) {
        this.call(24, {
            roomid: d,
            joindata: b,
            isdevroom: e,
            serverdomainnameneeded: c
        }, f, g, h)
    };
    a.createJoinRoom = function(d, b, e, c, f, g, h, l, k, m) {
        this.call(27, {
            roomid: d,
            roomtype: b,
            visible: e,
            roomdata: c,
            joindata: f,
            isdevroom: g,
            serverdomainnameneeded: h
        }, l, k, m)
    };
    a.listRooms = function(d, b, e, c, f, g, h, l) {
        this.call(30, {
            roomtype: d,
            searchcriteria: b,
            resultlimit: e,
            resultoffset: c,
            onlydevrooms: f
        }, g, h, l)
    };
    a.userLeftRoom = function(d, b, e, c, f, g) {
        this.call(40, {
            extendedroomid: d,
            newplayercount: b,
            closed: e
        }, c, f, g)
    };
    a.writeError = function(d, b, e, c, f, g, h, l) {
        this.call(50, {
            source: d,
            error: b,
            details: e,
            stacktrace: c,
            extradata: f
        }, g, h, l)
    };
    a.updateRoom = function(d, b, e, c, f, g) {
        this.call(53, {
            extendedroomid: d,
            visible: b,
            roomdata: e
        }, c, f, g)
    };
    _pio.ValueType = {
        String: 0,
        Int: 1,
        UInt: 2,
        Long: 3,
        Bool: 4,
        Float: 5,
        Double: 6,
        ByteArray: 7,
        DateTime: 8,
        Array: 9,
        Obj: 10
    };
    a.createObjects = function(d, b, e, c, f) {
        this.call(82, {
            objects: d,
            loadexisting: b
        }, e, c, f)
    };
    a.loadObjects = function(d, b, e, c) {
        this.call(85, {
                objectids: d
            },
            b, e, c)
    };
    _pio.LockType = {
        NoLocks: 0,
        LockIndividual: 1,
        LockAll: 2
    };
    a.saveObjectChanges = function(d, b, e, c, f, g) {
        this.call(88, {
            locktype: d,
            changesets: b,
            createifmissing: e
        }, c, f, g)
    };
    a.deleteObjects = function(d, b, e, c) {
        this.call(91, {
            objectids: d
        }, b, e, c)
    };
    a.loadMatchingObjects = function(d, b, e, c, f, g, h) {
        this.call(94, {
            table: d,
            index: b,
            indexvalue: e,
            limit: c
        }, f, g, h)
    };
    a.loadIndexRange = function(d, b, e, c, f, g, h, l) {
        this.call(97, {
            table: d,
            index: b,
            startindexvalue: e,
            stopindexvalue: c,
            limit: f
        }, g, h, l)
    };
    a.deleteIndexRange = function(d, b, e,
        c, f, g, h) {
        this.call(100, {
            table: d,
            index: b,
            startindexvalue: e,
            stopindexvalue: c
        }, f, g, h)
    };
    a.loadMyPlayerObject = function(d, b, e) {
        this.call(103, {}, d, b, e)
    };
    a.payVaultReadHistory = function(d, b, e, c, f, g) {
        this.call(160, {
            page: d,
            pagesize: b,
            targetuserid: e
        }, c, f, g)
    };
    a.payVaultRefresh = function(d, b, e, c, f) {
        this.call(163, {
            lastversion: d,
            targetuserid: b
        }, e, c, f)
    };
    a.payVaultConsume = function(d, b, e, c, f) {
        this.call(166, {
            ids: d,
            targetuserid: b
        }, e, c, f)
    };
    a.payVaultCredit = function(d, b, e, c, f, g) {
        this.call(169, {
                amount: d,
                reason: b,
                targetuserid: e
            },
            c, f, g)
    };
    a.payVaultDebit = function(d, b, e, c, f, g) {
        this.call(172, {
            amount: d,
            reason: b,
            targetuserid: e
        }, c, f, g)
    };
    a.payVaultBuy = function(d, b, e, c, f, g) {
        this.call(175, {
            items: d,
            storeitems: b,
            targetuserid: e
        }, c, f, g)
    };
    a.payVaultGive = function(d, b, e, c, f) {
        this.call(178, {
            items: d,
            targetuserid: b
        }, e, c, f)
    };
    a.payVaultPaymentInfo = function(d, b, e, c, f, g) {
        this.call(181, {
            provider: d,
            purchasearguments: b,
            items: e
        }, c, f, g)
    };
    a.payVaultUsePaymentInfo = function(d, b, e, c, f) {
        this.call(184, {
            provider: d,
            providerarguments: b
        }, e, c, f)
    };
    a.partnerPayTrigger =
        function(d, b, e, c, f) {
            this.call(200, {
                key: d,
                count: b
            }, e, c, f)
        };
    a.partnerPaySetTag = function(d, b, e, c) {
        this.call(203, {
            partnerid: d
        }, b, e, c)
    };
    a.notificationsRefresh = function(d, b, e, c) {
        this.call(213, {
            lastversion: d
        }, b, e, c)
    };
    a.notificationsRegisterEndpoints = function(d, b, e, c, f) {
        this.call(216, {
            lastversion: d,
            endpoints: b
        }, e, c, f)
    };
    a.notificationsSend = function(d, b, e, c) {
        this.call(219, {
            notifications: d
        }, b, e, c)
    };
    a.notificationsToggleEndpoints = function(d, b, e, c, f, g) {
        this.call(222, {
            lastversion: d,
            endpoints: b,
            enabled: e
        }, c, f, g)
    };
    a.notificationsDeleteEndpoints = function(d, b, e, c, f) {
        this.call(225, {
            lastversion: d,
            endpoints: b
        }, e, c, f)
    };
    a.gameRequestsSend = function(d, b, e, c, f, g) {
        this.call(241, {
            requesttype: d,
            requestdata: b,
            requestrecipients: e
        }, c, f, g)
    };
    a.gameRequestsRefresh = function(d, b, e, c) {
        this.call(244, {
            playcodes: d
        }, b, e, c)
    };
    a.gameRequestsDelete = function(d, b, e, c) {
        this.call(247, {
            requestids: d
        }, b, e, c)
    };
    a.achievementsRefresh = function(d, b, e, c) {
        this.call(271, {
            lastversion: d
        }, b, e, c)
    };
    a.achievementsLoad = function(d, b, e, c) {
        this.call(274, {
                userids: d
            },
            b, e, c)
    };
    a.achievementsProgressSet = function(d, b, e, c, f) {
        this.call(277, {
            achievementid: d,
            progress: b
        }, e, c, f)
    };
    a.achievementsProgressAdd = function(d, b, e, c, f) {
        this.call(280, {
            achievementid: d,
            progressdelta: b
        }, e, c, f)
    };
    a.achievementsProgressMax = function(d, b, e, c, f) {
        this.call(283, {
            achievementid: d,
            progress: b
        }, e, c, f)
    };
    a.achievementsProgressComplete = function(d, b, e, c) {
        this.call(286, {
            achievementid: d
        }, b, e, c)
    };
    a.playerInsightRefresh = function(d, b, e) {
        this.call(301, {}, d, b, e)
    };
    a.playerInsightSetSegments = function(d, b, e, c) {
        this.call(304, {
            segments: d
        }, b, e, c)
    };
    a.playerInsightTrackInvitedBy = function(d, b, e, c, f) {
        this.call(307, {
            invitinguserid: d,
            invitationchannel: b
        }, e, c, f)
    };
    a.playerInsightTrackEvents = function(d, b, e, c) {
        this.call(311, {
            events: d
        }, b, e, c)
    };
    a.playerInsightTrackExternalPayment = function(d, b, e, c, f) {
        this.call(314, {
            currency: d,
            amount: b
        }, e, c, f)
    };
    a.playerInsightSessionKeepAlive = function(d, b, e) {
        this.call(317, {}, d, b, e)
    };
    a.playerInsightSessionStop = function(d, b, e) {
        this.call(320, {}, d, b, e)
    };
    a.oneScoreLoad = function(d, b, e, c) {
        this.call(351, {
                userids: d
            },
            b, e, c)
    };
    a.oneScoreSet = function(d, b, e, c) {
        this.call(354, {
            score: d
        }, b, e, c)
    };
    a.oneScoreAdd = function(d, b, e, c) {
        this.call(357, {
            score: d
        }, b, e, c)
    };
    a.oneScoreRefresh = function(d, b, e) {
        this.call(360, {}, d, b, e)
    };
    a.simpleConnect = function(d, b, e, c, f, g, h, l, k) {
        this.call(400, {
            gameid: d,
            usernameoremail: b,
            password: e,
            playerinsightsegments: c,
            clientapi: f,
            clientinfo: g
        }, h, l, k)
    };
    a.simpleRegister = function(d, b, e, c, f, g, h, l, k, m, p, n, r, z) {
        this.call(403, {
            gameid: d,
            username: b,
            password: e,
            email: c,
            captchakey: f,
            captchavalue: g,
            extradata: h,
            partnerid: l,
            playerinsightsegments: k,
            clientapi: m,
            clientinfo: p
        }, n, r, z)
    };
    a.simpleRecoverPassword = function(d, b, e, c, f) {
        this.call(406, {
            gameid: d,
            usernameoremail: b
        }, e, c, f)
    };
    a.kongregateConnect = function(d, b, e, c, f, g, h, l, k) {
        this.call(412, {
            gameid: d,
            userid: b,
            gameauthtoken: e,
            playerinsightsegments: c,
            clientapi: f,
            clientinfo: g
        }, h, l, k)
    };
    a.simpleGetCaptcha = function(d, b, e, c, f, g) {
        this.call(415, {
            gameid: d,
            width: b,
            height: e
        }, c, f, g)
    };
    a.facebookOAuthConnect = function(d, b, e, c, f, g, h, l, k) {
        this.call(418, {
            gameid: d,
            accesstoken: b,
            partnerid: e,
            playerinsightsegments: c,
            clientapi: f,
            clientinfo: g
        }, h, l, k)
    };
    a.steamConnect = function(d, b, e, c, f, g, h, l, k) {
        this.call(421, {
            gameid: d,
            steamappid: b,
            steamsessionticket: e,
            playerinsightsegments: c,
            clientapi: f,
            clientinfo: g
        }, h, l, k)
    };
    a.simpleUserGetSecureLoginInfo = function(d, b, e) {
        this.call(424, {}, d, b, e)
    };
    a.leaderboardsGet = function(d, b, e, c, f, g, h, l, k) {
        this.call(431, {
            group: d,
            leaderboard: b,
            index: e,
            count: c,
            neighbouruserid: f,
            filteruserids: g
        }, h, l, k)
    };
    a.leaderboardsSet = function(d, b, e, c, f, g) {
        this.call(434, {
            group: d,
            leaderboard: b,
            score: e
        }, c, f, g)
    };
    a.leaderboardsCount = function(d, b, e, c, f) {
        this.call(437, {
            group: d,
            leaderboard: b
        }, e, c, f)
    };
    a.joinCluster = function(d, b, e, c, f, g, h, l, k, m, p, n, r, z, w, v, B) {
        this.call(504, {
            clusteraccesskey: d,
            isdevelopmentserver: b,
            ports: e,
            machinename: c,
            version: f,
            machineid: g,
            os: h,
            cpu: l,
            cpucores: k,
            cpulogicalcores: m,
            cpuaddresswidth: p,
            cpumaxclockspeed: n,
            rammegabytes: r,
            ramspeed: z
        }, w, v, B)
    };
    a.serverHeartbeat = function(d, b, e, c, f, g, h, l, k, m, p, n, r, z, w, v, B, u, x, q) {
        this.call(510, {
            serverid: d,
            appdomains: b,
            servertypes: e,
            machinecpu: c,
            processcpu: f,
            memoryusage: g,
            avaliablememory: h,
            freememory: l,
            runningrooms: k,
            usedresources: m,
            apirequests: p,
            apirequestserror: n,
            apirequestsfailed: r,
            apirequestsexecuting: z,
            apirequestsqueued: w,
            apirequeststime: v,
            serverunixtimeutc: B
        }, u, x, q)
    };
    a.getGameAssemblyUrl = function(d, b, e, c, f, g) {
        this.call(513, {
            clusteraccesskey: d,
            gamecodeid: b,
            machineid: e
        }, c, f, g)
    };
    a.devServerLogin = function(d, b, e, c, f) {
        this.call(524, {
            username: d,
            password: b
        }, e, c, f)
    };
    a.webserviceOnlineTest = function(d, b, e) {
        this.call(533, {}, d, b, e)
    };
    a.getServerInfo = function(d,
        b, e, c) {
        this.call(540, {
            machineid: d
        }, b, e, c)
    };
    a.socialRefresh = function(d, b, e) {
        this.call(601, {}, d, b, e)
    };
    a.socialLoadProfiles = function(d, b, e, c) {
        this.call(604, {
            userids: d
        }, b, e, c)
    }
})();
PlayerIOError = function(a, d, b) {
    this.code = a;
    this.message = d;
    this.stack = b;
    this.stack || (b = Error(), this.stack = b.stack || b.stacktrace || b.StackTrace);
    this.toString = function() {
        return "PlayerIOError[" + a + "]: " + d
    }
};
PlayerIOError.prototype = Error();
PlayerIOErrorCode = {
    UnsupportedMethod: "UnsupportedMethod",
    GeneralError: "GeneralError",
    InternalError: "InternalError",
    AccessDenied: "AccessDenied",
    InvalidMessageFormat: "InvalidMessageFormat",
    MissingValue: "MissingValue",
    GameRequired: "GameRequired",
    ExternalError: "ExternalError",
    ArgumentOutOfRange: "ArgumentOutOfRange",
    GameDisabled: "GameDisabled",
    UnknownGame: "UnknownGame",
    UnknownConnection: "UnknownConnection",
    InvalidAuth: "InvalidAuth",
    NoServersAvailable: "NoServersAvailable",
    RoomDataTooLarge: "RoomDataTooLarge",
    RoomAlreadyExists: "RoomAlreadyExists",
    UnknownRoomType: "UnknownRoomType",
    UnknownRoom: "UnknownRoom",
    MissingRoomId: "MissingRoomId",
    RoomIsFull: "RoomIsFull",
    NotASearchColumn: "NotASearchColumn",
    QuickConnectMethodNotEnabled: "QuickConnectMethodNotEnabled",
    UnknownUser: "UnknownUser",
    InvalidPassword: "InvalidPassword",
    InvalidRegistrationData: "InvalidRegistrationData",
    InvalidBigDBKey: "InvalidBigDBKey",
    BigDBObjectTooLarge: "BigDBObjectTooLarge",
    BigDBObjectDoesNotExist: "BigDBObjectDoesNotExist",
    UnknownTable: "UnknownTable",
    UnknownIndex: "UnknownIndex",
    InvalidIndexValue: "InvalidIndexValue",
    NotObjectCreator: "NotObjectCreator",
    KeyAlreadyUsed: "KeyAlreadyUsed",
    StaleVersion: "StaleVersion",
    CircularReference: "CircularReference",
    HeartbeatFailed: "HeartbeatFailed",
    InvalidGameCode: "InvalidGameCode",
    VaultNotLoaded: "VaultNotLoaded",
    UnknownPayVaultProvider: "UnknownPayVaultProvider",
    DirectPurchaseNotSupportedByProvider: "DirectPurchaseNotSupportedByProvider",
    BuyingCoinsNotSupportedByProvider: "BuyingCoinsNotSupportedByProvider",
    NotEnoughCoins: "NotEnoughCoins",
    ItemNotInVault: "ItemNotInVault",
    InvalidPurchaseArguments: "InvalidPurchaseArguments",
    InvalidPayVaultProviderSetup: "InvalidPayVaultProviderSetup",
    UnknownPartnerPayAction: "UnknownPartnerPayAction",
    InvalidType: "InvalidType",
    IndexOutOfBounds: "IndexOutOfBounds",
    InvalidIdentifier: "InvalidIdentifier",
    InvalidArgument: "InvalidArgument",
    LoggedOut: "LoggedOut",
    InvalidSegment: "InvalidSegment",
    GameRequestsNotLoaded: "GameRequestsNotLoaded",
    AchievementsNotLoaded: "AchievementsNotLoaded",
    UnknownAchievement: "UnknownAchievement",
    NotificationsNotLoaded: "NotificationsNotLoaded",
    InvalidNotificationsEndpoint: "InvalidNotificationsEndpoint",
    NetworkIssue: "NetworkIssue",
    OneScoreNotLoaded: "OneScoreNotLoaded",
    PublishingNetworkNotAvailable: "PublishingNetworkNotAvailable",
    PublishingNetworkNotLoaded: "PublishingNetworkNotLoaded",
    DialogClosed: "DialogClosed",
    AdTrackCheckCookie: "AdTrackCheckCookie",
    codes: {
        0: "UnsupportedMethod",
        1: "GeneralError",
        2: "InternalError",
        3: "AccessDenied",
        4: "InvalidMessageFormat",
        5: "MissingValue",
        6: "GameRequired",
        7: "ExternalError",
        8: "ArgumentOutOfRange",
        9: "GameDisabled",
        10: "UnknownGame",
        11: "UnknownConnection",
        12: "InvalidAuth",
        13: "NoServersAvailable",
        14: "RoomDataTooLarge",
        15: "RoomAlreadyExists",
        16: "UnknownRoomType",
        17: "UnknownRoom",
        18: "MissingRoomId",
        19: "RoomIsFull",
        20: "NotASearchColumn",
        21: "QuickConnectMethodNotEnabled",
        22: "UnknownUser",
        23: "InvalidPassword",
        24: "InvalidRegistrationData",
        25: "InvalidBigDBKey",
        26: "BigDBObjectTooLarge",
        27: "BigDBObjectDoesNotExist",
        28: "UnknownTable",
        29: "UnknownIndex",
        30: "InvalidIndexValue",
        31: "NotObjectCreator",
        32: "KeyAlreadyUsed",
        33: "StaleVersion",
        34: "CircularReference",
        40: "HeartbeatFailed",
        41: "InvalidGameCode",
        50: "VaultNotLoaded",
        51: "UnknownPayVaultProvider",
        52: "DirectPurchaseNotSupportedByProvider",
        54: "BuyingCoinsNotSupportedByProvider",
        55: "NotEnoughCoins",
        56: "ItemNotInVault",
        57: "InvalidPurchaseArguments",
        58: "InvalidPayVaultProviderSetup",
        70: "UnknownPartnerPayAction",
        80: "InvalidType",
        81: "IndexOutOfBounds",
        82: "InvalidIdentifier",
        83: "InvalidArgument",
        84: "LoggedOut",
        90: "InvalidSegment",
        100: "GameRequestsNotLoaded",
        110: "AchievementsNotLoaded",
        111: "UnknownAchievement",
        120: "NotificationsNotLoaded",
        121: "InvalidNotificationsEndpoint",
        130: "NetworkIssue",
        131: "OneScoreNotLoaded",
        200: "PublishingNetworkNotAvailable",
        201: "PublishingNetworkNotLoaded",
        301: "DialogClosed",
        302: "AdTrackCheckCookie"
    }
};
(function() {
    _pio.client = function(a, d, b, e) {
        this.connectUserId = e;
        this.gameId = d;
        this.gameFS = new _pio.gameFS(d, b);
        this.errorLog = new _pio.errorLog(a);
        this.payVault = new _pio.payVault(a);
        this.bigDB = new _pio.bigDB(a);
        this.multiplayer = new _pio.multiplayer(a);
        this.gameRequests = new _pio.gameRequests(a);
        this.achievements = new _pio.achievements(a);
        this.playerInsight = new _pio.playerInsight(a);
        this.oneScore = new _pio.oneScore(a);
        this.leaderboards = new _pio.leaderboards(a, this.connectUserId);
        this.notifications = new _pio.notifications(a);
        this.publishingNetwork = new _pio.publishingNetwork(a, this.connectUserId)
    }
})();
(function() {
    var a = {};
    _pio.gameFS = function(d, b) {
        if ("string" == typeof b && 0 < b.length) {
            var e = (b || "").split("|");
            if (1 <= e.length)
                for (var c = a[d.toLowerCase()] = {}, f = 0; f != e.length; f++) {
                    var g = e[f];
                    "alltoredirect" == g || "cdnmap" == g ? c.baseUrl = e[f + 1] : "alltoredirectsecure" == g || "cdnmapsecure" == g ? c.secureBaseUrl = e[f + 1] : c["." + g] = e[f + 1]
                }
        }
        this.getUrl = function(h, l) {
            if ("/" == !h[0]) throw _pio.error("The path given to getUrl must start with a slash, like: '/myfile.swf' or '/folder/file.jpg'");
            var k = a[d];
            return k ? (l ? k.secureBaseUrl :
                k.baseUrl) + (k["." + h] || h) : (l ? "https" : "http") + "://r.playerio.com/r/" + d + h
        }
    }
})();
(function() {
    _pio.gameRequests = function(a) {
        function d(c) {
            if (null == c || 0 == c.length) return [];
            for (var f = [], g = 0; g != c.length; g++) {
                var h = c[g];
                f.push(new _pio.gameRequest(h.id, h.type, h.senderuserid, h.created, h.data))
            }
            return f
        }
        var b = [];
        this.waitingRequests = "[ERROR: You tried to access gameRequests.waitingRequests before loading waiting requests. You have to call the refresh method first.]";
        var e = this;
        this.send = function(c, f, g, h, l) {
            a.gameRequestsSend(c, _pio.convertToKVArray(f), g, h, l, function(k) {})
        };
        this.refresh =
            function(c, f) {
                a.gameRequestsRefresh(b, c, f, function(g) {
                    e._playCodes = g.newplaycodes;
                    e.waitingRequests = d(g.requests)
                })
            };
        this["delete"] = function(c, f, g) {
            if ("object" == typeof c || c.length) {
                for (var h = [], l = 0; l != c.length; l++) {
                    var k = c[l].id;
                    if (k) h.push(k);
                    else {
                        c = _pio.error("No GameRequest id found on item#" + l + ". You have to use requests from the gameRequests.waitingRequests array. For instance: client.gameRequests.delete(client.gameRequests.waitingRequests, ...)");
                        _pio.handleError(c, g, c.code, c.message);
                        return
                    }
                }
                a.gameRequestsDelete(h,
                    f, g,
                    function(m) {
                        e.waitingRequests = d(m.requests)
                    })
            } else c = _pio.error("The first argument to delete should be an array: client.gameRequests.delete([requests], ...)"), _pio.handleError(c, g, c.code, c.message)
        }
    };
    _pio.gameRequest = function(a, d, b, e, c) {
        this.id = a;
        this.type = d;
        this.senderUserId = b;
        this.created = new Date(e);
        this.data = _pio.convertFromKVArray(c)
    }
})();
(function() {
    _pio.errorLog = function(a) {
        this.writeError = function(d, b, e, c) {
            a.writeError("Javascript", d, b, e, _pio.convertToKVArray(c))
        }
    }
})();
(function() {
    _pio.quickConnect = function() {
        this.simpleGetCaptcha = function(a, d, b, e, c) {
            (new _pio.channel).simpleGetCaptcha(a, d, b, e, c, function(f) {
                return new _pio.simpleGetCaptchaOutput(f.captchakey, f.captchaimageurl)
            })
        };
        this.simpleRecoverPassword = function(a, d, b, e) {
            (new _pio.channel).simpleRecoverPassword(a, d, b, e, function(c) {})
        }
    };
    _pio.simpleGetCaptchaOutput = function(a, d) {
        this.captchaKey = a;
        this.captchaImageUrl = d
    };
    PlayerIO.quickConnect = new _pio.quickConnect
})();
(function() {
    _pio.payVault = function(a) {
        function d(c) {
            if (null != c && (b = c.version, e.coins = c.coins || 0, e.items = [], c.items && c.items.length))
                for (var f = 0; f != c.items.length; f++) {
                    var g = c.items[f],
                        h = e.items[f] = new _pio.vaultItem(g.id, g.itemkey, (new Date).setTime(g.purchasedate));
                    _pio.bigDBDeserialize(g.properties, h, !0)
                }
        }
        var b = null;
        this.coins = "[ERROR: you tried to access payVault.coins before the vault was loaded. You have to refresh the vault before the .coins property is set to the right value]";
        this.items = "[ERROR: you tried to access payVault.items before the vault was loaded. You have to refresh the vault before the .items property is set to the right value]";
        this.has = function(c) {
            if (null == b) throw new PlayerIOError(PlayerIOErrorCode.VaultNotLoaded, "Cannot access items before vault has been loaded. Please refresh the vault first");
            for (var f = 0; f != this.items.length; f++)
                if (this.items[f].itemKey == c) return !0;
            return !1
        };
        this.first = function(c) {
            if (null == b) throw new PlayerIOError(PlayerIOErrorCode.VaultNotLoaded, "Cannot access items before vault has been loaded. Please refresh the vault first");
            for (var f = 0; f != this.items.length; f++)
                if (this.items[f].itemKey == c) return this.items[f];
            return null
        };
        this.count = function(c) {
            if (null == b) throw new PlayerIOError(PlayerIOErrorCode.VaultNotLoaded, "Cannot access items before vault has been loaded. Please refresh the vault first");
            for (var f = 0, g = 0; g != this.items.length; g++) this.items[g].itemKey == c && f++;
            return f
        };
        this.refresh = function(c, f) {
            a.payVaultRefresh(b, null, c, f, function(g) {
                d(g.vaultcontents)
            })
        };
        this.readHistory = function(c, f, g, h) {
            a.payVaultReadHistory(c, f, null, g, h, function(l) {
                for (var k = [], m = 0; m != l.entries.length; m++) {
                    var p = l.entries[m];
                    k.push(new _pio.payVaultHistoryEntry(p.type, p.amount, p.timestamp, p.itemkeys || [], p.reason, p.providertransactionid, p.providerprice))
                }
                return k
            })
        };
        this.credit = function(c, f, g, h) {
            a.payVaultCredit(c, f, null, g, h, function(l) {
                d(l.vaultcontents)
            })
        };
        this.debit = function(c, f, g, h) {
            a.payVaultDebit(c, f, null, g, h, function(l) {
                d(l.vaultcontents)
            })
        };
        this.consume = function(c, f, g) {
            if ("object" == typeof c || c.length) {
                for (var h = [], l = 0; l != c.length; l++) {
                    var k = c[l].id;
                    if (k) h.push(k);
                    else {
                        c = _pio.error("No PayVault item id found on item#" +
                            l + ". You have to use items from the payVault.items array. For instance: client.payVault.consume([client.payVault.first('sportscar')], ...)");
                        _pio.handleError(c, g, c.code, c.message);
                        return
                    }
                }
                a.payVaultConsume(h, null, f, g, function(m) {
                    d(m.vaultcontents)
                })
            } else c = _pio.error("The first argument to consume should be an array: client.payVault.consume([item], ...)"), _pio.handleError(c, g, c.code, c.message)
        };
        this.buy = function(c, f, g, h) {
            a.payVaultBuy(_pio.convertBuyItems(c), f, null, g, h, function(l) {
                d(l.vaultcontents)
            })
        };
        this.give = function(c, f, g) {
            a.payVaultGive(_pio.convertBuyItems(c), null, f, g, function(h) {
                d(h.vaultcontents)
            })
        };
        this.getBuyCoinsInfo = function(c, f, g, h) {
            a.payVaultPaymentInfo(c, _pio.convertToKVArray(f), null, g, h, function(l) {
                return _pio.convertFromKVArray(l.providerarguments)
            })
        };
        this.getBuyDirectInfo = function(c, f, g, h, l) {
            a.payVaultPaymentInfo(c, _pio.convertToKVArray(f), _pio.convertBuyItems(g), h, l, function(k) {
                return _pio.convertFromKVArray(k.providerarguments)
            })
        };
        var e = this
    };
    _pio.convertBuyItems = function(a) {
        if (null ==
            a) return [];
        for (var d = [], b = 0; b != a.length; b++) {
            var e = a[b].itemkey;
            if (!e) throw _pio.error("You have to specify an itemkey for the payvault item. Example:  {itemkey:'car'}");
            d.push({
                itemkey: e,
                payload: _pio.compareForChanges({
                    itemkey: e
                }, a[b], !0, !0)
            })
        }
        return d
    };
    _pio.vaultItem = function(a, d, b) {
        this.id = a;
        this.itemKey = d;
        this.purchaseDate = b
    };
    _pio.payVaultHistoryEntry = function(a, d, b, e, c, f, g) {
        this.type = a;
        this.amount = d;
        this.timestamp = (new Date).setTime(b);
        this.itemKeys = e;
        this.reason = c;
        this.providerTransactionId =
            f;
        this.providerPrice = g
    }
})();
(function() {
    _pio.bigDB = function(a) {
        function d() {
            for (var f = 0; f < c.length; f++) {
                var g = c[f],
                    h = !0,
                    l;
                for (l in g.objects)
                    if (g.objects[l]._internal_("get-is-saving")) {
                        h = !1;
                        break
                    }
                if (h) {
                    for (l in g.objects)
                        for (h = f + 1; h < c.length; h++) {
                            futureSave = c[h];
                            for (var k = 0; k < futureSave.objects.length; k++) futureSave.objects[k] == g.objects[l] && futureSave.fullOverwrite == g.fullOverwrite && futureSave.useOptimisticLock == g.useOptimisticLock && (g.changesets[l] = futureSave.changesets[k], g.futureSaves.push(futureSave))
                        }
                    c.splice(f, 1);
                    f--;
                    g.execute()
                }
            }
        }

        function b(f, g) {
            null == f ? f = [] : f instanceof Array || (f = [f]);
            null != g && (f = f.concat([g]));
            for (var h = [], l = 0; l != f.length; l++) {
                var k = f[l];
                switch (typeof k) {
                    case "boolean":
                        h.push({
                            valuetype: _pio.ValueType.Bool,
                            bool: k
                        });
                        break;
                    case "string":
                        h.push({
                            valuetype: _pio.ValueType.String,
                            string: k
                        });
                        break;
                    case "number":
                        0 != k % 1 ? h.push({
                            valuetype: _pio.ValueType.Double,
                            "double": k
                        }) : -2147483648 < k && 2147483647 > k ? h.push({
                            valuetype: _pio.ValueType.Int,
                            "int": k
                        }) : 0 < k && 4294967295 > k ? h.push({
                            valuetype: _pio.ValueType.UInt,
                            uint: k
                        }) : h.push({
                            valuetype: _pio.ValueType.Long,
                            "long": k
                        });
                        break;
                    case "object":
                        if (k.getTime && k.getMilliseconds) h.push({
                            valuetype: _pio.ValueType.DateTime,
                            datetime: k.getTime()
                        });
                        else throw Error("Don't know how to serialize type '" + typeof k + "' for BigDB");
                        break;
                    default:
                        throw Error("Don't know how to serialize type '" + typeof k + "' for BigDB");
                }
            }
            return h
        }
        var e = this,
            c = [];
        this.createObject = function(f, g, h, l, k) {
            var m = _pio.compareForChanges({}, h || {}, !0, !0);
            a.createObjects([{
                    key: g,
                    table: f,
                    properties: m
                }], !1, l,
                k,
                function(p) {
                    if (1 == p.objects.length) return new _pio.databaseobject(e, f, p.objects[0].key, p.objects[0].version, !1, m);
                    throw new PlayerIOError(PlayerIOErrorCode.GeneralError, "Error creating object");
                })
        };
        this.loadMyPlayerObject = function(f, g) {
            a.loadMyPlayerObject(f, g, function(h) {
                return new _pio.databaseobject(e, "PlayerObjects", h.playerobject.key, h.playerobject.version, !0, h.playerobject.properties)
            })
        };
        this.load = function(f, g, h, l) {
            a.loadObjects([{
                table: f,
                keys: [g]
            }], h, l, function(k) {
                if (1 == k.objects.length) return null ==
                    k.objects[0] ? null : new _pio.databaseobject(e, f, k.objects[0].key, k.objects[0].version, !1, k.objects[0].properties);
                throw new PlayerIOError(PlayerIOErrorCode.GeneralError, "Error loading object");
            })
        };
        this.loadKeys = function(f, g, h, l) {
            a.loadObjects([{
                table: f,
                keys: g
            }], h, l, function(k) {
                for (var m = [], p = 0; p != k.objects.length; p++) {
                    var n = k.objects[p];
                    m[p] = null == n ? null : new _pio.databaseobject(e, f, n.key, n.version, !1, n.properties)
                }
                return m
            })
        };
        this.loadOrCreate = function(f, g, h, l) {
            a.createObjects([{
                key: g,
                table: f,
                properties: []
            }], !0, h, l, function(k) {
                if (1 == k.objects.length) return new _pio.databaseobject(e, f, k.objects[0].key, k.objects[0].version, !1, k.objects[0].properties);
                throw new PlayerIOError(PlayerIOErrorCode.GeneralError, "Error creating object");
            })
        };
        this.deleteKeys = function(f, g, h, l) {
            a.deleteObjects([{
                table: f,
                keys: g
            }], h, l, function(k) {
                return null
            })
        };
        this.loadKeysOrCreate = function(f, g, h, l) {
            for (var k = [], m = 0; m != g.length; m++) k.push({
                key: g[m],
                table: f,
                properties: []
            });
            a.createObjects(k, !0, h, l, function(p) {
                for (var n = [], r = 0; r != p.objects.length; r++) {
                    var z =
                        p.objects[r];
                    n[r] = new _pio.databaseobject(e, f, z.key, z.version, !1, z.properties)
                }
                return n
            })
        };
        this.loadSingle = function(f, g, h, l, k) {
            a.loadMatchingObjects(f, g, b(h), 1, l, k, function(m) {
                return 0 == m.objects.length ? null : new _pio.databaseobject(e, f, m.objects[0].key, m.objects[0].version, !1, m.objects[0].properties)
            })
        };
        this.loadRange = function(f, g, h, l, k, m, p, n) {
            a.loadIndexRange(f, g, b(h, l), b(h, k), m, p, n, function(r) {
                for (var z = [], w = 0; w != r.objects.length; w++) {
                    var v = r.objects[w];
                    z[w] = null == v ? null : new _pio.databaseobject(e,
                        f, v.key, v.version, !1, v.properties)
                }
                return z
            })
        };
        this.deleteRange = function(f, g, h, l, k, m, p) {
            a.deleteIndexRange(f, g, b(h, l), b(h, k), m, p, function() {})
        };
        this.saveChanges = function(f, g, h, l, k, m) {
            var p = 1 == m;
            m = [];
            for (var n in h) {
                var r = h[n];
                if (!(r.existsInDatabase && r.key && r.table && r._internal_ && r.save)) {
                    f = _pio.error("You can only save database objects that exist in the database");
                    _pio.handleError(f, k, f.code, f.message);
                    return
                }
                var z = _pio.compareForChanges(g ? {} : r._internal_("get-dbCurrent"), r, !0, !0);
                (g || 0 < z.length) &&
                m.push({
                    key: r._internal_("get-key"),
                    table: r._internal_("get-table"),
                    fulloverwrite: g,
                    onlyifversion: f ? r._internal_("get-version") : null,
                    changes: z
                })
            }
            c.push({
                objects: h,
                changesets: m,
                fullOverwrite: g,
                useOptimisticLock: f,
                futureSaves: [],
                setIsSavingOnAll: function(w) {
                    for (var v = 0; v != this.objects.length; v++) this.objects[v]._internal_("set-is-saving", w)
                },
                done: function() {
                    this.setIsSavingOnAll(!1);
                    d()
                },
                execute: function() {
                    var w = this;
                    w.setIsSavingOnAll(!0);
                    0 < w.changesets.length ? a.saveObjectChanges(_pio.LockType.LockAll,
                        w.changesets, p, l,
                        function(v) {
                            w.done();
                            _pio.handleError(v, k, v.code, v.message)
                        },
                        function(v) {
                            for (var B = 0; B != w.objects.length; B++) {
                                var u = w.objects[B];
                                u._internal_("set-version", v.versions[B]);
                                u._internal_("change-dbCurrent", w.changesets[B].changes);
                                for (var x = 0; x != w.futureSaves.length; x++)
                                    for (var q = w.futureSaves[x], t = 0; t < q.objects.length; t++) q.objects[t] == u && (q.changesets.splice(t, 1), q.objects.splice(t, 1), t--)
                            }
                            w.done()
                        }) : (w.done(), setTimeout(l, 1))
                }
            });
            d()
        }
    };
    _pio.databaseobject = function(a, d, b, e, c, f) {
        var g = {},
            h = !1;
        _pio.bigDBDeserialize(f, g, !0);
        this.table = d;
        this.key = b;
        this.existsInDatabase = !0;
        this.save = function(l, k, m, p) {
            a.saveChanges(l, k, [this], m, p, c)
        };
        this._internal_ = function(l, k) {
            switch (l) {
                case "get-table":
                    return d;
                case "get-key":
                    return b;
                case "set-is-saving":
                    h = k;
                case "get-is-saving":
                    return h;
                case "get-version":
                    return e;
                case "set-version":
                    e = k;
                case "get-dbCurrent":
                    return g;
                case "change-dbCurrent":
                    _pio.bigDBDeserialize(k, g, !0)
            }
        };
        _pio.bigDBDeserialize(f, this, !0)
    };
    _pio.compareForChanges = function(a, d, b,
        e) {
        var c = [],
            f;
        for (f in d) {
            var g = d[f],
                h = a ? a[f] : null;
            switch (f) {
                case "table":
                    if (e) continue;
                case "key":
                    if (e) continue;
                case "save":
                    if (e) continue;
                case "existsInDatabase":
                    if (e) continue;
                case "_internal_":
                    if (e) continue;
                case "_circular_reference_finder_":
                    continue
            }
            if (null != g) {
                var l = b ? {
                    name: f
                } : {
                    index: parseInt(f)
                };
                switch (typeof g) {
                    case "boolean":
                        g != h && (l.value = {
                            valuetype: _pio.ValueType.Bool,
                            bool: g
                        }, c.push(l));
                        break;
                    case "number":
                        g != h && (isFinite(g) && Math.floor(g) === g ? l.value = -2147483648 <= g && 2147483647 >= g ? {
                            valuetype: _pio.ValueType.Int,
                            "int": g
                        } : 0 < g && 4294967295 >= g ? {
                            valuetype: _pio.ValueType.UInt,
                            uint: g
                        } : -0x7ffffffffffffc00 <= g && 0x7ffffffffffffc00 >= g ? {
                            valuetype: _pio.ValueType.Long,
                            "long": g
                        } : 0 < g && 1.844674407370955E19 >= g ? {
                            valuetype: _pio.ValueType.ULong,
                            ulong: g
                        } : {
                            valuetype: _pio.ValueType.Double,
                            "double": g
                        } : l.value = {
                            valuetype: _pio.ValueType.Double,
                            "double": g
                        }, c.push(l));
                        break;
                    case "string":
                        g != h && (l.value = {
                            valuetype: _pio.ValueType.String,
                            string: g
                        }, c.push(l));
                        break;
                    case "object":
                        if (g.getTime && g.getMilliseconds) g + "" != h + "" && (l.value = {
                            valuetype: _pio.ValueType.DateTime,
                            datetime: g.getTime()
                        }, c.push(l));
                        else {
                            if (g._circular_reference_finder_) throw new PlayerIOError(PlayerIOErrorCode.CircularReference, "The object you're trying to save contains a circular reference for " + (b ? "a property named" : "the array entry") + "): " + f);
                            g._circular_reference_finder_ = !0;
                            var k = g instanceof Array;
                            if (k && g.bytearray) {
                                k = Array(g.length);
                                for (h = 0; h != k.length; h++) {
                                    var m = g[h];
                                    if (0 <= m && 255 >= m) k[h] = m;
                                    else throw new PlayerIOError(PlayerIOErrorCode.GeneralError, "The bytearray property '" + f + "' was supposed to only contain byte (0-255) values, but contained the value: " +
                                        m);
                                }
                                l.value = {
                                    valuetype: _pio.ValueType.ByteArray,
                                    bytearray: k
                                }
                            } else h = _pio.compareForChanges(h, g, !k, !1), l.value = k ? {
                                valuetype: _pio.ValueType.Array,
                                arrayproperties: h
                            } : {
                                valuetype: _pio.ValueType.Obj,
                                objectproperties: h
                            };
                            c.push(l);
                            delete g._circular_reference_finder_
                        }
                        break;
                    case "undefined":
                        break;
                    case "function":
                        break;
                    default:
                        throw Error("Don't know how to serialize type '" + typeof g + "' for BigDB");
                }
            }
        }
        for (f in a) null != d[f] && "undefined" != typeof d[f] || c.push(b ? {
            name: f
        } : {
            index: parseInt(f)
        });
        return c
    };
    _pio.bigDBDeserialize =
        function(a, d, b) {
            for (var e in a) {
                var c = a[e],
                    f = b ? c.name : c.index || 0;
                if (c = c.value) switch (c.valuetype || 0) {
                    case _pio.ValueType.String:
                        d[f] = c.string || "";
                        break;
                    case _pio.ValueType.Int:
                        d[f] = c["int"] || 0;
                        break;
                    case _pio.ValueType.UInt:
                        d[f] = c.uint || 0;
                        break;
                    case _pio.ValueType.Long:
                        d[f] = c["long"] || 0;
                        break;
                    case _pio.ValueType.Bool:
                        d[f] = c.bool || 0;
                        break;
                    case _pio.ValueType.Float:
                        d[f] = c["float"] || 0;
                        break;
                    case _pio.ValueType.Double:
                        d[f] = c["double"] || 0;
                        break;
                    case _pio.ValueType.ByteArray:
                        d[f] = c.bytearray;
                        d[f].bytearray = !0;
                        break;
                    case _pio.ValueType.DateTime:
                        d[f] = new Date(c.datetime || 0);
                        break;
                    case _pio.ValueType.Array:
                        var g = d[f] instanceof Array ? d[f] : [];
                        _pio.bigDBDeserialize(c.arrayproperties, g, !1);
                        d[f] = g;
                        break;
                    case _pio.ValueType.Obj:
                        g = "object" == typeof d[f] ? d[f] : {}, _pio.bigDBDeserialize(c.objectproperties, g, !0), d[f] = g
                } else delete d[f]
            }
        }
})();
(function() {
    _pio.multiplayer = function(b) {
        var e = this;
        this.developmentServer = null;
        this.useSecureConnections = !1;
        this.createRoom = function(c, f, g, h, l, k) {
            b.createRoom(c, f, g, _pio.convertToKVArray(h), null != e.developmentServer, l, k, function(m) {
                return m.roomid
            })
        };
        this.joinRoom = function(c, f, g, h) {
            clearTimeout(setTimeout(function() {
                g(new _pio.connection)
            }, 1E4));
            var l = Error();
            b.joinRoom(c, _pio.convertToKVArray(f), null != e.developmentServer, e.useSecureConnections, function() {}, h, function(k) {
                return new _pio.connection(l,
                    e.developmentServer, e.useSecureConnections, k.endpoints, k.joinkey, f || {}, g, h)
            })
        };
        this.createJoinRoom = function(c, f, g, h, l, k, m) {
            clearTimeout(setTimeout(function() {
                k(new _pio.connection)
            }, 1E4));
            var p = Error();
            b.createJoinRoom(c, f, g, _pio.convertToKVArray(h), _pio.convertToKVArray(l), null != e.developmentServer, e.useSecureConnections, function() {}, m, function(n) {
                return new _pio.connection(p, e.developmentServer, e.useSecureConnections, n.endpoints, n.joinkey, l || {}, k, m)
            })
        };
        this.listRooms = function(c, f, g, h, l, k) {
            b.listRooms(c,
                _pio.convertToKVArray(f), g, h, null != e.developmentServer, l, k,
                function(m) {
                    var p = [];
                    if (m.rooms && 0 < m.rooms.length)
                        for (var n = 0; n != m.rooms.length; n++) {
                            var r = m.rooms[n];
                            p.push(new _pio.roomInfo(r.id, r.roomtype, r.onlineusers, _pio.convertFromKVArray(r.roomdata)))
                        }
                    return p
                })
        }
    };
    _pio.websocketConnection = function(b, e, c, f, g, h, l) {
        var k = this,
            m = !1,
            p = new _pio.messageSerializer,
            n = !1,
            r = null;
        e = (e ? "wss://" : "ws://") + c + "/";
        try {
            r = "undefined" != typeof MozWebSocket ? new MozWebSocket(e) : new WebSocket(e)
        } catch (w) {
            g(!1, "" + w);
            return
        }
        var z =
            setTimeout(function() {
                m || (m = !0, g(!1, "Connect attempt timed out"))
            }, f);
        r.onopen = function() {
            m || (clearTimeout(z), n = m = !0, g(n))
        };
        r.onclose = function(w) {
            k.disconnect()
        };
        r.onerror = function(w) {
            k.disconnect()
        };
        r.onmessage = function(w) {
            if (n)
                if (b) {
                    var v = new FileReader;
                    v.onloadend = function() {
                        for (var B = new Uint8Array(v.result), u = Array(B.length), x = 0; x != B.length; x++) u[x] = B[x];
                        l(p.deserializeMessage(u, 0, u.length))
                    };
                    v.readAsArrayBuffer(w.data)
                } else w = _pio.base64decode(w.data), l(p.deserializeMessage(w, 0, w.length))
        };
        this.disconnect = function() {
            if (n) {
                n = !1;
                h();
                try {
                    r.close()
                } catch (w) {
                    _pio.debugLog(w)
                }
            }
        };
        this.sendMessage = function(w) {
            w = p.serializeMessage(w);
            if (b) {
                for (var v = new Uint8Array(w.length), B = 0; B < w.length; B++) v[B] = w[B];
                r.send(v.buffer)
            } else w = _pio.base64encode(w), r.send(w)
        }
    };
    _pio.connection = function(b, e, c, f, g, h, l, k) {
        function m(x) {
            function q() {
                if (0 < y.length) {
                    var C = y[0];
                    y.splice(0, 1);
                    var L = x(c, C, 4E3, function(G, K) {
                        if (G) {
                            v = L;
                            p.connected = !0;
                            var N = p.createMessage("join");
                            N.addString(g);
                            if (null != h)
                                for (var R in h) N.addString(R),
                                    N.addString("" + h[R]);
                            p.sendMessage(N)
                        } else _pio.debugLog("Unable to connect to endpoint: " + C + '. reason: "' + K + (0 < y.length ? '". Trying next endpoint.' : '". No more endpoints to try.')), q()
                    }, function(G) {
                        p.connected && (p.connected = !1, setTimeout(function() {
                            for (var K = 0; K != r.length; K++) _pio.runCallback(r[K].callback, p, r[K].stackSource)
                        }, 100))
                    }, function(G) {
                        n ? "playerio.joinresult" == G.type ? (n = !1, G.getBoolean(0) ? _pio.runCallback(l, p, null) : _pio.handleError(b, k, G.getInt(1), G.getString(2))) : _pio.handleError(b, k, PlayerIOErrorCode.GeneralError,
                            "The expected inital messagetype is: playerio.joinresult, received: " + joinResult.getType()) : (t(G.type, G), t("*", G))
                    })
                } else _pio.handleError(b, k, PlayerIOErrorCode.GeneralError, "Could not establish a socket connection to any of the given endpoints for the room")
            }

            function t(C, L) {
                var G = z[C];
                if (G)
                    for (var K = 0; K < G.length; K++) _pio.runCallback(G[K].callback, L, G[K].stackSource)
            }
            var y = [];
            if (e) y.push(e);
            else
                for (var D = 0; D != f.length; D++) y.push(f[D].address + ":" + f[D].port);
            q()
        }
        var p = this,
            n = !0,
            r = [],
            z = {},
            w = [],
            v = null,
            B = /(WebKit|Firefox|Trident)\/([0-9]+)/gi.exec(navigator.userAgent),
            u = B && 3 <= B.length ? B[1] : null;
        B = B && 3 <= B.length ? parseInt(B[2]) : null;
        window.FileReader && "WebKit" == u && 535 <= B || "Firefox" == u && 11 <= B || "Trident" == u && 6 <= B ? m(function(x, q, t, y, D, C) {
            return new _pio.websocketConnection(!0, x, q, t, y, D, C)
        }) : _pio.isFlashFallbackEnabled(function(x) {
            x ? m(function(q, t, y, D, C, L) {
                return new _pio.flashSocketConnection(t, y, D, C, L)
            }) : m(function(q, t, y, D, C, L) {
                return new _pio.websocketConnection(!1, q, t, y, D, C, L)
            })
        });
        this.connected = !1;
        this.addDisconnectCallback = function(x) {
            r.push({
                callback: x,
                stackSourc: Error()
            })
        };
        this.addMessageCallback = function(x, q) {
            null == x && (x = "*");
            var t = z[x];
            t || (z[x] = t = []);
            t.push({
                callback: q,
                stackSource: Error()
            })
        };
        this.removeDisconnectCallback = function(x) {
            for (var q = 0; q < r.length; q++) r[q].callback == x && (r.splice(q, 1), q--)
        };
        this.removeMessageCallback = function(x) {
            for (var q in z)
                for (var t = z[q], y = 0; y < t.length; y++) t[y].callback == x && (t.splice(y, 1), y--)
        };
        this.createMessage = function(x) {
            for (var q = new _pio.message(x),
                    t = 1; t < arguments.length; t++) q.add(arguments[t]);
            return q
        };
        this.send = function(x) {
            var q = this.createMessage.apply(this, arguments);
            this.sendMessage(q)
        };
        this.sendMessage = function(x) {
            p.connected ? v.sendMessage(x) : w.push(x)
        };
        this.disconnect = function() {
            p.connected && v.disconnect()
        }
    };
    _pio.message = function(b) {
        function e(m, p, n, r) {
            if (m) k.push(p), l.push(n), h.length = k.length;
            else throw _pio.error("The given value (" + p + ") is not " + r);
        }

        function c(m, p) {
            if (m > k.length) throw _pio.error("this message (" + h.type + ") only has " +
                k.length + " entries");
            if (l[m] == p) return k[m];
            throw _pio.error("Value at index:" + m + " is a " + f(l[m]) + " and not a " + f(p) + " as requested. The value is: " + k[m]);
        }

        function f(m) {
            return {
                0: "Integer",
                1: "Unsigned Integer",
                2: "Long",
                3: "Unsigned Long",
                4: "Double",
                5: "Float",
                6: "String",
                7: "ByteArray",
                8: "Boolean"
            }[m]
        }

        function g(m) {
            var p = "object" == typeof m && "undefined" != typeof m.length;
            if (p)
                for (var n = 0; n != m.length; n++)
                    if (255 < m[n] || 0 > m[n]) {
                        p = !1;
                        break
                    }
            return p
        }
        var h = this,
            l = [],
            k = [];
        this.type = b;
        this.length = 0;
        this.add = function() {
            for (var m =
                    0; m < arguments.length; m++) {
                var p = arguments[m];
                switch (typeof p) {
                    case "string":
                        h.addString(p);
                        break;
                    case "boolean":
                        h.addBoolean(p);
                        break;
                    case "number":
                        if (isFinite(p) && Math.floor(p) === p)
                            if (-2147483648 <= p && 2147483647 >= p) {
                                h.addInt(p);
                                break
                            } else if (0 < p && 4294967295 >= p) {
                            h.addUInt(p);
                            break
                        } else if (-0x7ffffffffffffc00 <= p && 0x7ffffffffffffc00 >= p) {
                            h.addLong(p);
                            break
                        } else if (0 < p && 1.844674407370955E19 >= p) {
                            h.addULong(p);
                            break
                        }
                        h.addDouble(p);
                        break;
                    case "object":
                        if (g(p)) {
                            this.addByteArray(p);
                            break
                        }
                    default:
                        throw _pio.error("The type of the value (" +
                            p + ") cannot be inferred");
                }
            }
        };
        this.addInt = function(m) {
            e(-2147483648 <= m && 2147483647 >= m, Math.trunc(m), 0, "an integer (32bit)")
        };
        this.addUInt = function(m) {
            e(0 <= m && 4294967295 >= m, Math.trunc(m), 1, "an unsigned integer (32bit)")
        };
        this.addLong = function(m) {
            e(-0x7ffffffffffffc00 <= m && 0x7ffffffffffffc00 >= m, Math.trunc(m), 2, "a long (64bit)")
        };
        this.addULong = function(m) {
            e(0 <= m && 1.844674407370955E19 >= m, m, 3, "an unsigned long (64bit)")
        };
        this.addBoolean = function(m) {
            e(!0, m ? !0 : !1, 8, "a boolean value")
        };
        this.addFloat = function(m) {
            e(!0,
                Number(m), 5, "a floating point value (32bit)")
        };
        this.addDouble = function(m) {
            e(!0, Number(m), 4, "a double floating point value (64bit)")
        };
        this.addByteArray = function(m) {
            e(g(m), m, 7, "a bytearray")
        };
        this.addString = function(m) {
            e(!0, m + "", 6, "a string")
        };
        this.getInt = function(m) {
            return c(m, 0)
        };
        this.getUInt = function(m) {
            return c(m, 1)
        };
        this.getLong = function(m) {
            return c(m, 2)
        };
        this.getULong = function(m) {
            return c(m, 3)
        };
        this.getBoolean = function(m) {
            return c(m, 8)
        };
        this.getDouble = function(m) {
            return c(m, 4)
        };
        this.getFloat =
            function(m) {
                return c(m, 5)
            };
        this.getByteArray = function(m) {
            return c(m, 7)
        };
        this.getString = function(m) {
            return c(m, 6)
        };
        this.toString = function() {
            for (var m = "msg.Type = " + this.type, p = 0; p != this.length; p++) m += ", msg[" + p + "] = " + k[p] + " (" + f(l[p]) + ")";
            return m
        };
        this._internal_ = function(m, p) {
            switch (m) {
                case "get-objects":
                    return k;
                case "get-types":
                    return l
            }
        }
    };
    _pio.roomInfo = function(b, e, c, f) {
        this.id = b;
        this.roomType = e;
        this.onlineUsers = c;
        this.roomData = f
    };
    _pio.byteWriter = function() {
        this.bytes = [];
        this.writeByte = function(b) {
            if (0 <=
                b && 255 >= b) this.bytes.push(b);
            else throw Error("This is not a byte value: " + b);
        };
        this.writeBytes = function(b) {
            for (var e = 0; e != b.length; e++) this.writeByte(b[e])
        };
        this.writeTagWithLength = function(b, e, c) {
            63 < b || 0 > b ? this.writeBottomPatternAndBytes(c, _pio.binaryserializer.bytesFromInt(b)) : this.writeByte(e | b)
        };
        this.writeBottomPatternAndBytes = function(b, e) {
            var c = 0;
            0 != e[0] ? c = 3 : 0 != e[1] ? c = 2 : 0 != e[2] && (c = 1);
            this.writeByte(b | c);
            for (c = e.length - c - 1; c != e.length; c++) this.writeByte(e[c])
        };
        this.writeLongPattern = function(b,
            e, c) {
            for (var f = 0, g = 0; 7 != g; g++)
                if (0 != c[g]) {
                    f = 7 - g;
                    break
                }
            3 < f ? this.writeByte(e | f - 4) : this.writeByte(b | f);
            for (g = c.length - f - 1; g != c.length; g++) this.writeByte(c[g])
        }
    };
    _pio.messageSerializer = function() {
        this.serializeMessage = function(b) {
            var e = new _pio.byteWriter;
            e.writeTagWithLength(b.length, 128, 4);
            var c = _pio.binaryserializer.bytesFromString(b.type);
            e.writeTagWithLength(c.length, 192, 12);
            e.writeBytes(c);
            for (var f = 0; f != b.length; f++) switch (c = b._internal_("get-objects")[f], b._internal_("get-types")[f]) {
                case 6:
                    c =
                        _pio.binaryserializer.bytesFromString(c);
                    e.writeTagWithLength(c.length, 192, 12);
                    e.writeBytes(c);
                    break;
                case 0:
                    e.writeTagWithLength(c, 128, 4);
                    break;
                case 1:
                    e.writeBottomPatternAndBytes(8, _pio.binaryserializer.bytesFromUInt(c));
                    break;
                case 2:
                    e.writeLongPattern(48, 52, _pio.binaryserializer.bytesFromLong(c));
                    break;
                case 3:
                    e.writeLongPattern(56, 60, _pio.binaryserializer.bytesFromULong(c));
                    break;
                case 7:
                    e.writeTagWithLength(c.length, 64, 16);
                    e.writeBytes(c);
                    break;
                case 4:
                    e.writeByte(3);
                    e.writeBytes(_pio.binaryserializer.bytesFromDouble(c));
                    break;
                case 5:
                    e.writeByte(2);
                    c = _pio.binaryserializer.bytesFromFloat(c);
                    e.writeBytes(c);
                    break;
                case 8:
                    e.writeByte(c ? 1 : 0)
            }
            return e.bytes
        };
        this.deserializeMessage = function(b, e, c) {
            var f = e;
            e += c;
            c = null;
            for (var g = 0; f < e;) {
                var h = 0,
                    l = 0,
                    k = b[f];
                f++;
                var m = k & 192;
                0 == m && (m = k & 60, 0 == m && (m = k));
                switch (m) {
                    case 12:
                    case 16:
                        h = (k & 3) + 1;
                        if (f + h > e) throw Error("Unexpected: Unfinished message");
                        k = h;
                        h = _pio.binaryserializer.intFromBytes(b, f, h);
                        f += k;
                        break;
                    case 192:
                        h = k & 63;
                        break;
                    case 128:
                        l = k & 63;
                        break;
                    case 64:
                        h = k & 63;
                        break;
                    case 4:
                    case 8:
                    case 48:
                    case 56:
                        h =
                            (k & 3) + 1;
                        break;
                    case 52:
                    case 60:
                        h = (k & 3) + 5;
                        break;
                    case 3:
                        h = 8;
                        break;
                    case 2:
                        h = 4
                }
                if (f + h > e) throw Error("Unexpected: Unfinished message");
                switch (m) {
                    case 12:
                    case 192:
                        null == c ? (c = new _pio.message(_pio.binaryserializer.stringFromBytes(b, f, h)), g++) : c.addString(_pio.binaryserializer.stringFromBytes(b, f, h));
                        break;
                    case 4:
                        l = _pio.binaryserializer.intFromBytes(b, f, h);
                    case 128:
                        0 == g ? g = l : c.addInt(l);
                        break;
                    case 16:
                    case 64:
                        c.addByteArray(b.slice(f, f + h));
                        break;
                    case 8:
                        c.addUInt(_pio.binaryserializer.uintFromBytes(b, f, h));
                        break;
                    case 48:
                    case 52:
                        c.addLong(_pio.binaryserializer.longFromBytes(b, f, h));
                        break;
                    case 56:
                    case 60:
                        c.addULong(_pio.binaryserializer.ulongFromBytes(b, f, h));
                        break;
                    case 3:
                        c.addDouble(_pio.binaryserializer.doubleFromBytes(b, f, h));
                        break;
                    case 2:
                        c.addFloat(_pio.binaryserializer.floatFromBytes(b, f, h));
                        break;
                    case 1:
                        c.addBoolean(!0);
                        break;
                    case 0:
                        c.addBoolean(!1)
                }
                f += h;
                if (null != c && 0 == --g) return c
            }
            throw Error("Unexpected: Misaligned message");
        }
    };
    _pio.binaryserializer = {
        pow2: function(b) {
            return 0 <= b && 31 > b ? 1 << b : this.pow2[b] ||
                (this.pow2[b] = Math.pow(2, b))
        },
        _intEncode: function(b, e) {
            if (4 == e) var c = [b >>> 24 & 255, b >>> 16 & 255, b >>> 8 & 255, b & 255];
            else {
                if (0 <= b) {
                    c = Math.floor(b / this.pow2(32));
                    var f = b - c * this.pow2(32)
                } else c = Math.floor(b / this.pow2(32)), f = b - c * this.pow2(32), c += this.pow2(32);
                c = [c >>> 24 & 255, c >>> 16 & 255, c >>> 8 & 255, c & 255, f >>> 24 & 255, f >>> 16 & 255, f >>> 8 & 255, f & 255]
            }
            return c
        },
        _floatEncode: function(b, e, c) {
            var f = 0 > b ? 1 : 0,
                g, h = ~(-1 << c - 1),
                l = 1 - h;
            0 > b && (b = -b);
            0 === b ? b = g = 0 : isNaN(b) ? (g = 2 * h + 1, b = 1) : Infinity === b ? (g = 2 * h + 1, b = 0) : (g = Math.floor(Math.log(b) /
                Math.LN2), g >= l && g <= h ? (b = Math.floor((b * this.pow2(-g) - 1) * this.pow2(e)), g += h) : (b = Math.floor(b / this.pow2(l - e)), g = 0));
            for (h = []; 8 <= e;) h.push(b % 256), b = Math.floor(b / 256), e -= 8;
            g = g << e | b;
            for (c += e; 8 <= c;) h.push(g & 255), g >>>= 8, c -= 8;
            h.push(f << c | g);
            h.reverse();
            return h
        },
        bytesFromString: function(b) {
            for (var e = [], c = 0; c < b.length; c++)
                if (127 >= b.charCodeAt(c)) e.push(b.charCodeAt(c));
                else
                    for (var f = encodeURIComponent(b.charAt(c)).substr(1).split("%"), g = 0; g < f.length; g++) e.push(parseInt(f[g], 16));
            return e
        },
        bytesFromInt: function(b) {
            return this._intEncode(b,
                4)
        },
        bytesFromUInt: function(b) {
            return this._intEncode(b, 4)
        },
        bytesFromLong: function(b) {
            return this._intEncode(b, 8)
        },
        bytesFromULong: function(b) {
            return this._intEncode(b, 8)
        },
        bytesFromFloat: function(b) {
            return this._floatEncode(b, 23, 8)
        },
        bytesFromDouble: function(b) {
            return this._floatEncode(b, 52, 11)
        },
        _intDecode: function(b, e, c, f, g) {
            var h = e + c - 1;
            e = g && c == f && b[e] & 128;
            f = 0;
            g = 1;
            for (var l = 0; l < c; l++) {
                var k = b[h - l];
                e && (k = (k ^ 255) + g, g = k >> 8, k &= 255);
                f += k * this.pow2(8 * l)
            }
            return e ? -f : f
        },
        _float32Decode: function(b, e) {
            var c = b.slice(e,
                    e + 4).reverse(),
                f = 1 - 2 * (c[3] >> 7),
                g = (c[3] << 1 & 255 | c[2] >> 7) - 127;
            c = (c[2] & 127) << 16 | c[1] << 8 | c[0];
            return 128 === g ? 0 !== c ? NaN : Infinity * f : -127 === g ? f * c * this.pow2(-149) : f * (1 + c * this.pow2(-23)) * this.pow2(g)
        },
        _float64Decode: function(b, e) {
            var c = b.slice(e, e + 8).reverse(),
                f = 1 - 2 * (c[7] >> 7),
                g = ((c[7] << 1 & 255) << 3 | c[6] >> 4) - 1023;
            c = (c[6] & 15) * this.pow2(48) + c[5] * this.pow2(40) + c[4] * this.pow2(32) + c[3] * this.pow2(24) + c[2] * this.pow2(16) + c[1] * this.pow2(8) + c[0];
            return 1024 === g ? 0 !== c ? NaN : Infinity * f : -1023 === g ? f * c * this.pow2(-1074) : f * (1 + c *
                this.pow2(-52)) * this.pow2(g)
        },
        stringFromBytes: function(b, e, c) {
            for (var f = "", g = e; g < e + c; g++) f += 127 >= b[g] ? 37 === b[g] ? "%25" : String.fromCharCode(b[g]) : "%" + b[g].toString(16).toUpperCase();
            return decodeURIComponent(f)
        },
        intFromBytes: function(b, e, c) {
            return this._intDecode(b, e, c, 4, !0)
        },
        uintFromBytes: function(b, e, c) {
            return this._intDecode(b, e, c, 4, !1)
        },
        longFromBytes: function(b, e, c) {
            return this._intDecode(b, e, c, 8, !0)
        },
        ulongFromBytes: function(b, e, c) {
            return this._intDecode(b, e, c, 8, !1)
        },
        floatFromBytes: function(b, e,
            c) {
            return 4 == c ? this._float32Decode(b, e) : NaN
        },
        doubleFromBytes: function(b, e, c) {
            return 8 == c ? this._float64Decode(b, e) : NaN
        }
    };
    for (var a = [], d = 0; 65 != d; d++) a["ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".charCodeAt(d)] = d;
    _pio.base64encode = function(b) {
        for (var e = [], c = 0; c < b.length; c++) {
            var f = b[c],
                g = ++c <= b.length ? b[c] : NaN,
                h = ++c <= b.length ? b[c] : NaN,
                l = f >> 2;
            f = (f & 3) << 4 | g >> 4;
            var k = (g & 15) << 2 | h >> 6,
                m = h & 63;
            isNaN(g) ? k = m = 64 : isNaN(h) && (m = 64);
            e.push("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".charAt(l));
            e.push("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".charAt(f));
            e.push("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".charAt(k));
            e.push("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".charAt(m))
        }
        return e.join("")
    };
    _pio.base64decode = function(b) {
        for (var e = [], c = 0; c < b.length; c++) {
            var f = a[b.charCodeAt(c)],
                g = ++c < b.length ? a[b.charCodeAt(c)] : 64,
                h = ++c < b.length ? a[b.charCodeAt(c)] : 64,
                l = ++c < b.length ? a[b.charCodeAt(c)] : 64,
                k = (g & 15) << 4 | h >> 2,
                m = (h & 3) <<
                6 | l;
            e.push(f << 2 | g >> 4);
            64 != h && (e.push(k), 64 != l && e.push(m))
        }
        return e
    }
})();
(function() {
    _pio.achievements = function(a) {
        function d(c, f) {
            var g = new _pio.achievement(c.identifier, c.title, c.description, c.imageurl, c.progress, c.progressgoal, c.lastupdated);
            if ("string" !== typeof e.myAchievements)
                for (var h = 0; h < e.myAchievements.length; h++) e.myAchievements[h].id == g.id && (e.myAchievements[h] = g, e.currentVersion = null);
            if (f)
                for (h = 0; h < e.onCompleteHandlers.length; h++)(0, e.onCompleteHandlers[h])(g);
            return g
        }
        var b = null;
        this.myAchievements = "[ERROR: You tried to access achievements.myAchievements before loading them. You have to call the refresh method first.]";
        this.onCompleteHandlers = [];
        var e = this;
        this.addOnComplete = function(c) {
            if ("function" === typeof c && 1 == c.length) e.onCompleteHandlers.push(c);
            else throw new PlayerIOError(PlayerIOErrorCode.InvalidArgument, "Expects argument to be a function that takes an achievement as an argument.");
        };
        this.get = function(c) {
            if ("string" === typeof e.myAchievements) return null;
            for (var f = 0; f < e.myAchievements.length; f++)
                if (e.myAchievements[f].id == c) return e.myAchievements[f];
            return null
        };
        this.refresh = function(c, f) {
            a.achievementsRefresh(b,
                c, f,
                function(g) {
                    if (b != g.version)
                        if (b = g.version, null == g.achievements || 0 == g.achievements.length) e.myAchievements = [];
                        else {
                            for (var h = [], l = 0; l < g.achievements.length; l++) {
                                var k = g.achievements[l];
                                h.push(new _pio.achievement(k.identifier, k.title, k.description, k.imageurl, k.progress, k.progressgoal, k.lastupdated))
                            }
                            e.myAchievements = h
                        }
                })
        };
        this.load = function(c, f, g) {
            "object" == typeof c || requests.length ? a.achievementsLoad(c, f, g, function(h) {
                if (null == h || 0 == h.length) return {};
                for (var l = {}, k = 0; k < h.userachievements.length; k++) {
                    for (var m =
                            h.userachievements[k], p = [], n = 0; n < m.achievements.length; n++) {
                        var r = m.achievements[n];
                        p.push(new _pio.achievement(r.identifier, r.title, r.description, r.imageurl, r.progress, r.progressgoal, r.lastupdated))
                    }
                    l[m.userid] = p
                }
                return l
            }) : (c = _pio.error("The first argument to load should be an array: client.achievements.load(['user1', 'user2', ...], ...)"), _pio.handleError(c, g, c.code, c.message))
        };
        this.progressSet = function(c, f, g, h) {
            a.achievementsProgressSet(c, f, g, h, function(l) {
                return d(l.achievement, l.completednow)
            })
        };
        this.progressAdd = function(c, f, g, h) {
            a.achievementsProgressAdd(c, f, g, h, function(l) {
                return d(l.achievement, l.completednow)
            })
        };
        this.progressMax = function(c, f, g, h) {
            a.achievementsProgressMax(c, f, g, h, function(l) {
                return d(l.achievement, l.completednow)
            })
        };
        this.progressComplete = function(c, f, g) {
            a.achievementsProgressComplete(c, f, g, function(h) {
                return d(h.achievement, h.completednow)
            })
        }
    };
    _pio.achievement = function(a, d, b, e, c, f, g) {
        this.id = a;
        this.title = d;
        this.description = b;
        this.imageUrl = e;
        this.progress = "undefined" ===
            typeof c ? 0 : c;
        this.progressGoal = f;
        this.lastUpdated = new Date(1E3 * g);
        this.progressRatio = this.progress / this.progressGoal;
        this.completed = this.progress == this.progressGoal
    }
})();
(function() {
    _pio.playerInsight = function(a) {
        function d(e) {
            b.playersOnline = -1 == e.playersonline ? "[ERROR: The current connection does not have the rights required to read the playersonline variable.]" : e.playersonline;
            b.segments = _pio.convertFromKVArray(e.segments)
        }
        this.playersOnline = "[ERROR: You tried to access playerInsight.playersOnline before loading it. You have to call the refresh method first.]";
        this.segments = {};
        var b = this;
        this.refresh = function(e, c) {
            a.playerInsightRefresh(e, c, function(f) {
                d(f.state)
            })
        };
        this.setSegments = function(e, c, f) {
            a.playerInsightSetSegments(_pio.convertToSegmentArray(e), c, f, function(g) {
                d(g.state)
            })
        };
        this.trackInvitedBy = function(e, c, f, g) {
            a.playerInsightTrackInvitedBy(e, c, f, g, function(h) {})
        };
        this.trackEvent = function(e, c, f, g) {
            a.playerInsightTrackEvents([{
                eventtype: e,
                value: c
            }], f, g, function(h) {})
        };
        this.trackExternalPayment = function(e, c, f, g) {
            a.playerInsightTrackExternalPayment(e, c, f, g, function(h) {})
        };
        this.sessionKeepAlive = function(e, c) {
            a.playerInsightSessionKeepAlive(e, c, function(f) {})
        }
    }
})();
(function() {
    _pio.leaderboards = function(a, d) {
        this.set = function(b, e, c, f, g) {
            a.leaderboardsSet(b, e, c, f, g, function(h) {
                return new _pio.leaderboardEntry(h.leaderboardentry.userid, h.leaderboardentry.rank, h.leaderboardentry.score)
            })
        };
        this.count = function(b, e, c, f) {
            a.leaderboardsCount(b, e, c, f, function(g) {
                return g.count
            })
        };
        this.getTop = function(b, e, c, f, g, h, l) {
            a.leaderboardsGet(b, e, c, f, null, g, h, l, function(k) {
                if (null == k || null == k.leaderboardentry || 0 == k.leaderboardentry.length) return [];
                for (var m = [], p = 0; p < k.leaderboardentry.length; p++) m.push(new _pio.leaderboardEntry(k.leaderboardentry[p].userid,
                    k.leaderboardentry[p].rank, k.leaderboardentry[p].score));
                return m
            })
        };
        this.getNeighbourhood = function(b, e, c, f, g, h, l) {
            a.leaderboardsGet(b, e, c, f, d, g, h, l, function(k) {
                if (null == k || null == k.leaderboardentry || 0 == k.leaderboardentry.length) return [];
                for (var m = [], p = 0; p < k.leaderboardentry.length; p++) m.push(new _pio.leaderboardEntry(k.leaderboardentry[p].userid, k.leaderboardentry[p].rank, k.leaderboardentry[p].score));
                return m
            })
        }
    };
    _pio.leaderboardEntry = function(a, d, b) {
        this.userId = a;
        this.rank = d;
        this.score = b
    }
})();
(function() {
    _pio.oneScore = function(a) {
        this.percentile = "[ERROR: You tried to access oneScore.percentile before loading the OneScore. You have to call the refresh method first.]";
        this.score = "[ERROR: You tried to access oneScore.score before loading the OneScore. You have to call the refresh method first.]";
        this.topRank = "[ERROR: You tried to access oneScore.topRank before loading the OneScore. You have to call the refresh method first.]";
        var d = this;
        this.refresh = function(b, e) {
            a.oneScoreRefresh(b, e, function(c) {
                c =
                    new _pio.oneScoreValue(c.onescore.percentile, c.onescore.score, c.onescore.toprank);
                d.percentile = c.percentile;
                d.score = c.score;
                d.topRank = c.toprank
            })
        };
        this.set = function(b, e, c) {
            a.oneScoreSet(b, e, c, function(f) {
                f = new _pio.oneScoreValue(f.onescore.percentile, f.onescore.score, f.onescore.toprank);
                d.percentile = f.percentile;
                d.score = f.score;
                d.topRank = f.toprank;
                return f
            })
        };
        this.add = function(b, e, c) {
            a.oneScoreAdd(b, e, c, function(f) {
                f = new _pio.oneScoreValue(f.onescore.percentile, f.onescore.score, f.onescore.toprank);
                d.percentile = f.percentile;
                d.score = f.score;
                d.topRank = f.toprank;
                return f
            })
        };
        this.load = function(b, e, c) {
            if ("object" == typeof b || requests.length) a.oneScoreLoad(b, e, c, function(f) {
                if (null == f || null == f.onescores || 0 == f.onescores.length) return [];
                for (var g = [], h = 0, l = 0; l < b.length; l++) {
                    var k = f.onescores[h];
                    k && b[l] == k.userid ? (g.push(new _pio.oneScoreValue(k.percentile, k.score, k.toprank)), h++) : g.push(null)
                }
                return g
            });
            else e = _pio.error("The first argument to load should be an array: client.oneScore.load(['user1', 'user2', ...], ...)"),
                _pio.handleError(e, c, e.code, e.message)
        }
    };
    _pio.oneScoreValue = function(a, d, b) {
        this.percentile = "undefined" === typeof a ? 0 : a;
        this.score = "undefined" === typeof d ? 0 : d;
        this.topRank = "undefined" === typeof b ? 0 : b
    }
})();
(function() {
    _pio.notifications = function(a) {
        function d(f) {
            if (f.version != c) {
                var g = [];
                if (f.endpoints)
                    for (var h = 0; h != f.endpoints.length; h++) {
                        var l = f.endpoints[h];
                        g[h] = new _pio.notificationEndpoint(l.type, l.identifier, _pio.convertFromKVArray(l.configuration), l.enabled ? !0 : !1)
                    }
                c = f.version;
                e.myEndpoints = g
            }
        }

        function b(f) {
            var g = [];
            if (f && 0 < f.length)
                for (var h = 0; h != f.length; h++) {
                    var l = f[h];
                    l.type && l.identifier && g.push({
                        type: l.type,
                        identifier: l.identifier
                    })
                }
            return g
        }
        this.myEndpoints = "[ERROR: You tried to access notifications.myEndpoints before calling refresh.]";
        var e = this,
            c = "";
        this.refresh = function(f, g) {
            a.notificationsRefresh(c, f, g, d)
        };
        this.registerEndpoint = function(f, g, h, l, k, m) {
            var p;
            a: {
                if ("" != c)
                    for (p = 0; p != e.myEndpoints.length; p++) {
                        var n = e.myEndpoints[p];
                        if (n.type == f && n.identifier == g) {
                            p = n;
                            break a
                        }
                    }
                p = null
            }(n = null == p || p.enabled != l) || (n = JSON.stringify(p.configuration) != JSON.stringify(h));
            n ? a.notificationsRegisterEndpoints(c, [{
                type: f,
                identifier: g,
                configuration: _pio.convertToKVArray(h),
                enabled: l
            }], k, m, d) : k && k()
        };
        this.toggleEndpoints = function(f, g, h, l) {
            f = b(f);
            0 < f.length ? a.notificationsToggleEndpoints(c, f, g ? !0 : !1, h, l, d) : h && h()
        };
        this.deleteEndpoints = function(f, g, h) {
            f = b(f);
            0 < f.length ? a.notificationsDeleteEndpoints(c, f, g, h, d) : g && g()
        };
        this.send = function(f, g, h) {
            for (var l = [], k = 0; k != f.length; k++) {
                var m = f[k],
                    p = {
                        recipient: m.recipientUserId,
                        endpointtype: m.endpointType,
                        data: {}
                    };
                0 != (p.recipient + "").length && 0 != (p.endpointtype + "").length || console.log("error");
                for (var n in m) "recipientUserId" != n && "endpointType" != n && (p.data[n] = m[n]);
                l[k] = p
            }
            0 < l.length ? a.notificationsSend(l,
                g, h, null) : g && g()
        }
    };
    _pio.notificationEndpoint = function(a, d, b, e) {
        this.type = a;
        this.identifier = d;
        this.configuration = b;
        this.enabled = e
    }
})();
(function() {
    _pio.publishingNetwork = function(a, d) {
        var b = this;
        this.profiles = new _pio.publishingNetworkProfiles(a);
        this.payments = new _pio.publishingNetworkPayments(a);
        this.relations = new _pio.publishingNetworkRelations(a, d, this);
        this.userToken = "[ERROR: you tried to access publishingNetwork.userToken before calling publishingNetwork.refresh(callback)]";
        this.refresh = function(e, c) {
            a.socialRefresh(e, c, function(f) {
                b.userToken = f.myprofile.usertoken;
                b.profiles.myProfile = new _pio.publishingNetworkProfile(f.myprofile);
                "undefined" == typeof _pio.friendLookup && (_pio.friendLookup = {}, _pio.blockedLookup = {});
                var g = _pio.friendLookup[b.profiles.myProfile.userId],
                    h = _pio.blockedLookup[b.profiles.myProfile.userId];
                g || h || (g = _pio.friendLookup[b.profiles.myProfile.userId] = {}, h = _pio.blockedLookup[b.profiles.myProfile.userId] = {});
                b.relations.friends = [];
                for (var l = 0; l != f.friends.length; l++) {
                    var k = new _pio.publishingNetworkProfile(f.friends[l]);
                    b.relations.friends.push(k);
                    g[k.userId] = !0
                }
                for (l = 0; l != f.blocked.length; l++) h[f.blocked[l]] = !0
            })
        }
    };
    _pio.showDialog = function(a, d, b, e) {
        if ("undefined" == typeof window.PublishingNetwork) throw new PlayerIOError(PlayerIOErrorCode.PublishingNetworkNotAvailable, "PublishingNetwork.js was not found on the current page. You have to include the 'piocdn.com/publishingnetwork.js' on the containing page to show dialogs. See http://playerio.com/documentation/ for more information.");
        b.__apitoken__ = d.token;
        window.PublishingNetwork.dialog(a, b, e)
    }
})();
(function() {
    _pio.publishingNetworkPayments = function(a) {
        this.showBuyCoinsDialog = function(d, b, e, c) {
            b || (b = {});
            b.coinamount = d;
            a.payVaultPaymentInfo("publishingnetwork", _pio.convertToKVArray(b), null, function(f) {
                _pio.showDialog("buy", a, f, function(g) {
                    g.error ? c(new PlayerIOError(PlayerIOErrorCode.GeneralError, g.error)) : e(g)
                })
            }, c, function(f) {
                return _pio.convertFromKVArray(f.providerarguments)
            })
        };
        this.showBuyItemsDialog = function(d, b, e, c) {
            a.payVaultPaymentInfo("publishingnetwork", _pio.convertToKVArray(b || {}),
                _pio.convertBuyItems(d),
                function(f) {
                    _pio.showDialog("buy", a, f, function(g) {
                        g.error ? c(new PlayerIOError(PlayerIOErrorCode.GeneralError, g.error)) : e(g)
                    })
                }, c,
                function(f) {
                    return _pio.convertFromKVArray(f.providerarguments)
                })
        }
    }
})();
(function() {
    _pio.publishingNetworkProfiles = function(a) {
        this.myProfile = "[ERROR: you tried to access publishingNetworkProfiles.myProfile before calling publishingNetwork.refresh(callback)]";
        this.showProfile = function(d, b) {
            _pio.showDialog("profile", a, {
                userId: d
            }, b)
        };
        this.loadProfiles = function(d, b, e) {
            a.socialLoadProfiles(d, b, e, function(c) {
                for (var f = [], g = 0; g != d.length; g++) {
                    var h = d[g];
                    f[g] = null;
                    for (var l = 0; l != c.profiles.length; l++) {
                        var k = c.profiles[l];
                        if (k && k.userid == h) {
                            f[g] = new _pio.publishingNetworkProfile(c.profiles[l]);
                            break
                        }
                    }
                }
                return f
            })
        }
    };
    _pio.publishingNetworkProfile = function(a) {
        this.userId = a.userid;
        this.displayName = a.displayname;
        this.avatarUrl = a.avatarurl;
        this.lastOnline = new Date(a.lastonline);
        this.countryCode = a.countrycode
    }
})();
(function() {
    _pio.publishingNetworkRelations = function(a, d, b) {
        this.friends = "[ERROR: you tried to access publishingNetworkRelations.friends before calling publishingNetwork.refresh(callback)]";
        this.isFriend = function(e) {
            if ("undefined" != typeof _pio.friendLookup && "undefined" != typeof _pio.friendLookup[d]) return _pio.friendLookup[d][e] || !1;
            throw new PlayerIOError(PlayerIOErrorCode.PublishingNetworkNotLoaded, "Cannot access profile, friends, ignored before Publishing Network has been loaded. Please refresh Publishing Network first");
        };
        this.isBlocked = function(e) {
            if ("undefined" != typeof _pio.blockedLookup && "undefined" != typeof _pio.blockedLookup[d]) return _pio.blockedLookup[d][e] || !1;
            throw new PlayerIOError(PlayerIOErrorCode.PublishingNetworkNotLoaded, "Cannot access profile, friends, ignored before Publishing Network has been loaded. Please refresh Publishing Network first");
        };
        this.showRequestFriendshipDialog = function(e, c) {
            _pio.showDialog("requestfriendship", a, {
                userId: e
            }, c)
        };
        this.showRequestBlockUserDialog = function(e, c) {
            _pio.showDialog("requestblockuser",
                a, {
                    userId: e
                },
                function() {
                    b.refresh(function() {
                        c && c()
                    }, function() {
                        c && c()
                    })
                })
        };
        this.showFriendsManager = function(e) {
            _pio.showDialog("friendsmanager", a, {}, function(c) {
                c.updated ? b.refresh(function() {
                    e && e()
                }, function() {
                    e && e()
                }) : e && e()
            })
        };
        this.showBlockedUsersManager = function(e) {
            _pio.showDialog("blockedusersmanager", a, {}, function(c) {
                c.updated ? b.refresh(function() {
                    e && e()
                }, function() {
                    e && e()
                }) : e && e()
            })
        }
    }
})();
(function() {
    function a(u) {
        u = String(u);
        return u.charAt(0).toUpperCase() + u.slice(1)
    }

    function d(u, x) {
        var q = -1,
            t = u ? u.length : 0;
        if ("number" == typeof t && -1 < t && t <= r)
            for (; ++q < t;) x(u[q], q, u);
        else e(u, x)
    }

    function b(u) {
        u = String(u).replace(/^ +| +$/g, "");
        return /^(?:webOS|i(?:OS|P))/.test(u) ? u : a(u)
    }

    function e(u, x) {
        for (var q in u) w.call(u, q) && x(u[q], q, u)
    }

    function c(u) {
        return null == u ? a(u) : v.call(u).slice(8, -1)
    }

    function f(u, x) {
        var q = null != u ? typeof u[x] : "number";
        return !/^(?:boolean|number|string|undefined)$/.test(q) &&
            ("object" == q ? !!u[x] : !0)
    }

    function g(u) {
        return String(u).replace(/([ -])(?!$)/g, "$1?")
    }

    function h(u, x) {
        var q = null;
        d(u, function(t, y) {
            q = x(q, t, y, u)
        });
        return q
    }

    function l(u) {
        function x(O) {
            return h(O, function(M, J) {
                var P = J.pattern || g(J);
                !M && (M = RegExp("\\b" + P + " *\\d+[.\\w_]*", "i").exec(u) || RegExp("\\b" + P + " *\\w+-[\\w]*", "i").exec(u) || RegExp("\\b" + P + "(?:; *(?:[a-z]+[_-])?[a-z]+\\d+|[^ ();-]*)", "i").exec(u)) && ((M = String(J.label && !RegExp(P, "i").test(J.label) ? J.label : M).split("/"))[1] && !/[\d.]+/.test(M[0]) && (M[0] +=
                    " " + M[1]), J = J.label || J, M = b(M[0].replace(RegExp(P, "i"), J).replace(RegExp("; *(?:" + J + "[_-])?", "i"), " ").replace(RegExp("(" + J + ")[-_.]?(\\w)", "i"), "$1 $2")));
                return M
            })
        }

        function q(O) {
            return h(O, function(M, J) {
                return M || (RegExp(J + "(?:-[\\d.]+/|(?: for [\\w-]+)?[ /-])([\\d.]+[^ ();/_-]*)", "i").exec(u) || 0)[1] || null
            })
        }
        var t = m,
            y = u && "object" == typeof u && "String" != c(u);
        y && (t = u, u = null);
        var D = t.navigator || {},
            C = D.userAgent || "";
        u || (u = C);
        var L = y ? !!D.likeChrome : /\bChrome\b/.test(u) && !/internal|\n/i.test(v.toString()),
            G = y ? "Object" : "ScriptBridgingProxyObject",
            K = y ? "Object" : "Environment",
            N = y && t.java ? "JavaPackage" : c(t.java),
            R = y ? "Object" : "RuntimeObject";
        K = (N = /\bJava/.test(N) && t.java) && c(t.environment) == K;
        var ca = N ? "a" : "\u03b1",
            da = N ? "b" : "\u03b2",
            Y = t.document || {},
            T = t.operamini || t.opera,
            V = z.test(V = y && T ? T["[[Class]]"] : c(T)) ? V : T = null,
            A, W = u;
        y = [];
        var X = null,
            U = u == C;
        C = U && T && "function" == typeof T.version && T.version();
        var H = function(O) {
                return h(O, function(M, J) {
                    return M || RegExp("\\b" + (J.pattern || g(J)) + "\\b", "i").exec(u) && (J.label ||
                        J)
                })
            }([{
                label: "EdgeHTML",
                pattern: "Edge"
            }, "Trident", {
                label: "WebKit",
                pattern: "AppleWebKit"
            }, "iCab", "Presto", "NetFront", "Tasman", "KHTML", "Gecko"]),
            E = function(O) {
                return h(O, function(M, J) {
                    return M || RegExp("\\b" + (J.pattern || g(J)) + "\\b", "i").exec(u) && (J.label || J)
                })
            }(["Adobe AIR", "Arora", "Avant Browser", "Breach", "Camino", "Electron", "Epiphany", "Fennec", "Flock", "Galeon", "GreenBrowser", "iCab", "Iceweasel", "K-Meleon", "Konqueror", "Lunascape", "Maxthon", {
                    label: "Microsoft Edge",
                    pattern: "Edge"
                }, "Midori", "Nook Browser",
                "PaleMoon", "PhantomJS", "Raven", "Rekonq", "RockMelt", {
                    label: "Samsung Internet",
                    pattern: "SamsungBrowser"
                }, "SeaMonkey", {
                    label: "Silk",
                    pattern: "(?:Cloud9|Silk-Accelerated)"
                }, "Sleipnir", "SlimBrowser", {
                    label: "SRWare Iron",
                    pattern: "Iron"
                }, "Sunrise", "Swiftfox", "Waterfox", "WebPositive", "Opera Mini", {
                    label: "Opera Mini",
                    pattern: "OPiOS"
                }, "Opera", {
                    label: "Opera",
                    pattern: "OPR"
                }, "Chrome", {
                    label: "Chrome Mobile",
                    pattern: "(?:CriOS|CrMo)"
                }, {
                    label: "Firefox",
                    pattern: "(?:Firefox|Minefield)"
                }, {
                    label: "Firefox for iOS",
                    pattern: "FxiOS"
                },
                {
                    label: "IE",
                    pattern: "IEMobile"
                }, {
                    label: "IE",
                    pattern: "MSIE"
                }, "Safari"
            ]),
            I = x([{
                    label: "BlackBerry",
                    pattern: "BB10"
                }, "BlackBerry", {
                    label: "Galaxy S",
                    pattern: "GT-I9000"
                }, {
                    label: "Galaxy S2",
                    pattern: "GT-I9100"
                }, {
                    label: "Galaxy S3",
                    pattern: "GT-I9300"
                }, {
                    label: "Galaxy S4",
                    pattern: "GT-I9500"
                }, {
                    label: "Galaxy S5",
                    pattern: "SM-G900"
                }, {
                    label: "Galaxy S6",
                    pattern: "SM-G920"
                }, {
                    label: "Galaxy S6 Edge",
                    pattern: "SM-G925"
                }, {
                    label: "Galaxy S7",
                    pattern: "SM-G930"
                }, {
                    label: "Galaxy S7 Edge",
                    pattern: "SM-G935"
                }, "Google TV", "Lumia", "iPad",
                "iPod", "iPhone", "Kindle", {
                    label: "Kindle Fire",
                    pattern: "(?:Cloud9|Silk-Accelerated)"
                }, "Nexus", "Nook", "PlayBook", "PlayStation Vita", "PlayStation", "TouchPad", "Transformer", {
                    label: "Wii U",
                    pattern: "WiiU"
                }, "Wii", "Xbox One", {
                    label: "Xbox 360",
                    pattern: "Xbox"
                }, "Xoom"
            ]),
            Q = function(O) {
                return h(O, function(M, J, P) {
                    return M || (J[I] || J[/^[a-z]+(?: +[a-z]+\b)*/i.exec(I)] || RegExp("\\b" + g(P) + "(?:\\b|\\w*\\d)", "i").exec(u)) && P
                })
            }({
                Apple: {
                    iPad: 1,
                    iPhone: 1,
                    iPod: 1
                },
                Archos: {},
                Amazon: {
                    Kindle: 1,
                    "Kindle Fire": 1
                },
                Asus: {
                    Transformer: 1
                },
                "Barnes & Noble": {
                    Nook: 1
                },
                BlackBerry: {
                    PlayBook: 1
                },
                Google: {
                    "Google TV": 1,
                    Nexus: 1
                },
                HP: {
                    TouchPad: 1
                },
                HTC: {},
                LG: {},
                Microsoft: {
                    Xbox: 1,
                    "Xbox One": 1
                },
                Motorola: {
                    Xoom: 1
                },
                Nintendo: {
                    "Wii U": 1,
                    Wii: 1
                },
                Nokia: {
                    Lumia: 1
                },
                Samsung: {
                    "Galaxy S": 1,
                    "Galaxy S2": 1,
                    "Galaxy S3": 1,
                    "Galaxy S4": 1
                },
                Sony: {
                    PlayStation: 1,
                    "PlayStation Vita": 1
                }
            }),
            F = function(O) {
                return h(O, function(M, J) {
                    var P = J.pattern || g(J);
                    if (!M && (M = RegExp("\\b" + P + "(?:/[\\d.]+|[ \\w.]*)", "i").exec(u))) {
                        var S = M,
                            Z = J.label || J,
                            aa = {
                                "10.0": "10",
                                "6.4": "10 Technical Preview",
                                "6.3": "8.1",
                                "6.2": "8",
                                "6.1": "Server 2008 R2 / 7",
                                "6.0": "Server 2008 / Vista",
                                "5.2": "Server 2003 / XP 64-bit",
                                "5.1": "XP",
                                "5.01": "2000 SP1",
                                "5.0": "2000",
                                "4.0": "NT",
                                "4.90": "ME"
                            };
                        P && Z && /^Win/i.test(S) && !/^Windows Phone /i.test(S) && (aa = aa[/[\d.]+$/.exec(S)]) && (S = "Windows " + aa);
                        S = String(S);
                        P && Z && (S = S.replace(RegExp(P, "i"), Z));
                        M = S = b(S.replace(/ ce$/i, " CE").replace(/\bhpw/i, "web").replace(/\bMacintosh\b/, "Mac OS").replace(/_PowerPC\b/i, " OS").replace(/\b(OS X) [^ \d]+/i, "$1").replace(/\bMac (OS X)\b/, "$1").replace(/\/(\d)/,
                            " $1").replace(/_/g, ".").replace(/(?: BePC|[ .]*fc[ \d.]+)$/i, "").replace(/\bx86\.64\b/gi, "x86_64").replace(/\b(Windows Phone) OS\b/, "$1").replace(/\b(Chrome OS \w+) [\d.]+\b/, "$1").split(" on ")[0])
                    }
                    return M
                })
            }(["Windows Phone", "Android", "CentOS", {
                    label: "Chrome OS",
                    pattern: "CrOS"
                }, "Debian", "Fedora", "FreeBSD", "Gentoo", "Haiku", "Kubuntu", "Linux Mint", "OpenBSD", "Red Hat", "SuSE", "Ubuntu", "Xubuntu", "Cygwin", "Symbian OS", "hpwOS", "webOS ", "webOS", "Tablet OS", "Tizen", "Linux", "Mac OS X", "Macintosh", "Mac",
                "Windows 98;", "Windows "
            ]);
        H && (H = [H]);
        Q && !I && (I = x([Q]));
        if (A = /\bGoogle TV\b/.exec(I)) I = A[0];
        /\bSimulator\b/i.test(u) && (I = (I ? I + " " : "") + "Simulator");
        "Opera Mini" == E && /\bOPiOS\b/.test(u) && y.push("running in Turbo/Uncompressed mode");
        "IE" == E && /\blike iPhone OS\b/.test(u) ? (A = l(u.replace(/like iPhone OS/, "")), Q = A.manufacturer, I = A.product) : /^iP/.test(I) ? (E || (E = "Safari"), F = "iOS" + ((A = / OS ([\d_]+)/i.exec(u)) ? " " + A[1].replace(/_/g, ".") : "")) : "Konqueror" != E || /buntu/i.test(F) ? Q && "Google" != Q && (/Chrome/.test(E) &&
            !/\bMobile Safari\b/i.test(u) || /\bVita\b/.test(I)) || /\bAndroid\b/.test(F) && /^Chrome/.test(E) && /\bVersion\//i.test(u) ? (E = "Android Browser", F = /\bAndroid\b/.test(F) ? F : "Android") : "Silk" == E ? (/\bMobi/i.test(u) || (F = "Android", y.unshift("desktop mode")), /Accelerated *= *true/i.test(u) && y.unshift("accelerated")) : "PaleMoon" == E && (A = /\bFirefox\/([\d.]+)\b/.exec(u)) ? y.push("identifying as Firefox " + A[1]) : "Firefox" == E && (A = /\b(Mobile|Tablet|TV)\b/i.exec(u)) ? (F || (F = "Firefox OS"), I || (I = A[1])) : !E || (A = !/\bMinefield\b/i.test(u) &&
            /\b(?:Firefox|Safari)\b/.exec(E)) ? (E && !I && /[\/,]|^[^(]+?\)/.test(u.slice(u.indexOf(A + "/") + 8)) && (E = null), (A = I || Q || F) && (I || Q || /\b(?:Android|Symbian OS|Tablet OS|webOS)\b/.test(F)) && (E = /[a-z]+(?: Hat)?/i.exec(/\bAndroid\b/.test(F) ? F : A) + " Browser")) : "Electron" == E && (A = (/\bChrome\/([\d.]+)\b/.exec(u) || 0)[1]) && y.push("Chromium " + A) : F = "Kubuntu";
        C || (C = q(["(?:Cloud9|CriOS|CrMo|Edge|FxiOS|IEMobile|Iron|Opera ?Mini|OPiOS|OPR|Raven|SamsungBrowser|Silk(?!/[\\d.]+$))", "Version", g(E), "(?:Firefox|Minefield|NetFront)"]));
        if (A = "iCab" == H && 3 < parseFloat(C) && "WebKit" || /\bOpera\b/.test(E) && (/\bOPR\b/.test(u) ? "Blink" : "Presto") || /\b(?:Midori|Nook|Safari)\b/i.test(u) && !/^(?:Trident|EdgeHTML)$/.test(H) && "WebKit" || !H && /\bMSIE\b/i.test(u) && ("Mac OS" == F ? "Tasman" : "Trident") || "WebKit" == H && /\bPlayStation\b(?! Vita\b)/i.test(E) && "NetFront") H = [A];
        "IE" == E && (A = (/; *(?:XBLWP|ZuneWP)(\d+)/i.exec(u) || 0)[1]) ? (E += " Mobile", F = "Windows Phone " + (/\+$/.test(A) ? A : A + ".x"), y.unshift("desktop mode")) : /\bWPDesktop\b/i.test(u) ? (E = "IE Mobile", F = "Windows Phone 8.x",
            y.unshift("desktop mode"), C || (C = (/\brv:([\d.]+)/.exec(u) || 0)[1])) : "IE" != E && "Trident" == H && (A = /\brv:([\d.]+)/.exec(u)) && (E && y.push("identifying as " + E + (C ? " " + C : "")), E = "IE", C = A[1]);
        if (U) {
            if (f(t, "global"))
                if (N && (A = N.lang.System, W = A.getProperty("os.arch"), F = F || A.getProperty("os.name") + " " + A.getProperty("os.version")), K) {
                    try {
                        C = t.require("ringo/engine").version.join("."), E = "RingoJS"
                    } catch (O) {
                        (A = t.system) && A.global.system == t.system && (E = "Narwhal", F || (F = A[0].os || null))
                    }
                    E || (E = "Rhino")
                } else "object" == typeof t.process &&
                    !t.process.browser && (A = t.process) && ("object" == typeof A.versions && ("string" == typeof A.versions.electron ? (y.push("Node " + A.versions.node), E = "Electron", C = A.versions.electron) : "string" == typeof A.versions.nw && (y.push("Chromium " + C, "Node " + A.versions.node), E = "NW.js", C = A.versions.nw)), E || (E = "Node.js", W = A.arch, F = A.platform, C = (C = /[\d.]+/.exec(A.version)) ? C[0] : null));
            else c(A = t.runtime) == G ? (E = "Adobe AIR", F = A.flash.system.Capabilities.os) : c(A = t.phantom) == R ? (E = "PhantomJS", C = (A = A.version || null) && A.major + "." + A.minor +
                "." + A.patch) : "number" == typeof Y.documentMode && (A = /\bTrident\/(\d+)/i.exec(u)) ? (C = [C, Y.documentMode], (A = +A[1] + 4) != C[1] && (y.push("IE " + C[1] + " mode"), H && (H[1] = ""), C[1] = A), C = "IE" == E ? String(C[1].toFixed(1)) : C[0]) : "number" == typeof Y.documentMode && /^(?:Chrome|Firefox)\b/.test(E) && (y.push("masking as " + E + " " + C), E = "IE", C = "11.0", H = ["Trident"], F = "Windows");
            F = F && b(F)
        }
        C && (A = /(?:[ab]|dp|pre|[ab]\d+pre)(?:\d+\+?)?$/i.exec(C) || /(?:alpha|beta)(?: ?\d)?/i.exec(u + ";" + (U && D.appMinorVersion)) || /\bMinefield\b/i.test(u) &&
            "a") && (X = /b/i.test(A) ? "beta" : "alpha", C = C.replace(RegExp(A + "\\+?$"), "") + ("beta" == X ? da : ca) + (/\d+\+?/.exec(A) || ""));
        if ("Fennec" == E || "Firefox" == E && /\b(?:Android|Firefox OS)\b/.test(F)) E = "Firefox Mobile";
        else if ("Maxthon" == E && C) C = C.replace(/\.[\d.]+/, ".x");
        else if (/\bXbox\b/i.test(I)) "Xbox 360" == I && (F = null), "Xbox 360" == I && /\bIEMobile\b/.test(u) && y.unshift("mobile mode");
        else if (!/^(?:Chrome|IE|Opera)$/.test(E) && (!E || I || /Browser|Mobi/.test(E)) || "Windows CE" != F && !/Mobi/i.test(u))
            if ("IE" == E && U) try {
                null ===
                    t.external && y.unshift("platform preview")
            } catch (O) {
                y.unshift("embedded")
            } else(/\bBlackBerry\b/.test(I) || /\bBB10\b/.test(u)) && (A = (RegExp(I.replace(/ +/g, " *") + "/([.\\d]+)", "i").exec(u) || 0)[1] || C) ? (A = [A, /BB10/.test(u)], F = (A[1] ? (I = null, Q = "BlackBerry") : "Device Software") + " " + A[0], C = null) : this != e && "Wii" != I && (U && T || /Opera/.test(E) && /\b(?:MSIE|Firefox)\b/i.test(u) || "Firefox" == E && /\bOS X (?:\d+\.){2,}/.test(F) || "IE" == E && (F && !/^Win/.test(F) && 5.5 < C || /\bWindows XP\b/.test(F) && 8 < C || 8 == C && !/\bTrident\b/.test(u))) &&
                !z.test(A = l.call(e, u.replace(z, "") + ";")) && A.name && (A = "ing as " + A.name + ((A = A.version) ? " " + A : ""), z.test(E) ? (/\bIE\b/.test(A) && "Mac OS" == F && (F = null), A = "identify" + A) : (A = "mask" + A, E = V ? b(V.replace(/([a-z])([A-Z])/g, "$1 $2")) : "Opera", /\bIE\b/.test(A) && (F = null), U || (C = null)), H = ["Presto"], y.push(A));
            else E += " Mobile";
        if (A = (/\bAppleWebKit\/([\d.]+\+?)/i.exec(u) || 0)[1]) {
            A = [parseFloat(A.replace(/\.(\d)$/, ".0$1")), A];
            if ("Safari" == E && "+" == A[1].slice(-1)) E = "WebKit Nightly", X = "alpha", C = A[1].slice(0, -1);
            else if (C ==
                A[1] || C == (A[2] = (/\bSafari\/([\d.]+\+?)/i.exec(u) || 0)[1])) C = null;
            A[1] = (/\bChrome\/([\d.]+)/i.exec(u) || 0)[1];
            537.36 == A[0] && 537.36 == A[2] && 28 <= parseFloat(A[1]) && "WebKit" == H && (H = ["Blink"]);
            U && (L || A[1]) ? (H && (H[1] = "like Chrome"), A = A[1] || (A = A[0], 530 > A ? 1 : 532 > A ? 2 : 532.05 > A ? 3 : 533 > A ? 4 : 534.03 > A ? 5 : 534.07 > A ? 6 : 534.1 > A ? 7 : 534.13 > A ? 8 : 534.16 > A ? 9 : 534.24 > A ? 10 : 534.3 > A ? 11 : 535.01 > A ? 12 : 535.02 > A ? "13+" : 535.07 > A ? 15 : 535.11 > A ? 16 : 535.19 > A ? 17 : 536.05 > A ? 18 : 536.1 > A ? 19 : 537.01 > A ? 20 : 537.11 > A ? "21+" : 537.13 > A ? 23 : 537.18 > A ? 24 : 537.24 > A ? 25 : 537.36 >
                A ? 26 : "Blink" != H ? "27" : "28")) : (H && (H[1] = "like Safari"), A = (A = A[0], 400 > A ? 1 : 500 > A ? 2 : 526 > A ? 3 : 533 > A ? 4 : 534 > A ? "4+" : 535 > A ? 5 : 537 > A ? 6 : 538 > A ? 7 : 601 > A ? 8 : "8"));
            H && (H[1] += " " + (A += "number" == typeof A ? ".x" : /[.+]/.test(A) ? "" : "+"));
            "Safari" == E && (!C || 45 < parseInt(C)) && (C = A)
        }
        "Opera" == E && (A = /\bzbov|zvav$/.exec(F)) ? (E += " ", y.unshift("desktop mode"), "zvav" == A ? (E += "Mini", C = null) : E += "Mobile", F = F.replace(RegExp(" *" + A + "$"), "")) : "Safari" == E && /\bChrome\b/.exec(H && H[1]) && (y.unshift("desktop mode"), E = "Chrome Mobile", C = null, /\bOS X\b/.test(F) ?
            (Q = "Apple", F = "iOS 4.3+") : F = null);
        C && 0 == C.indexOf(A = /[\d.]+$/.exec(F)) && -1 < u.indexOf("/" + A + "-") && (F = String(F.replace(A, "")).replace(/^ +| +$/g, ""));
        H && !/\b(?:Avant|Nook)\b/.test(E) && (/Browser|Lunascape|Maxthon/.test(E) || "Safari" != E && /^iOS/.test(F) && /\bSafari\b/.test(H[1]) || /^(?:Adobe|Arora|Breach|Midori|Opera|Phantom|Rekonq|Rock|Samsung Internet|Sleipnir|Web)/.test(E) && H[1]) && (A = H[H.length - 1]) && y.push(A);
        y.length && (y = ["(" + y.join("; ") + ")"]);
        Q && I && 0 > I.indexOf(Q) && y.push("on " + Q);
        I && y.push((/^on /.test(y[y.length -
            1]) ? "" : "on ") + I);
        if (F) {
            var ba = (A = / ([\d.+]+)$/.exec(F)) && "/" == F.charAt(F.length - A[0].length - 1);
            F = {
                architecture: 32,
                family: A && !ba ? F.replace(A[0], "") : F,
                version: A ? A[1] : null,
                toString: function() {
                    var O = this.version;
                    return this.family + (O && !ba ? " " + O : "") + (64 == this.architecture ? " 64-bit" : "")
                }
            }
        }(A = /\b(?:AMD|IA|Win|WOW|x86_|x)64\b/i.exec(W)) && !/\bi686\b/i.test(W) ? (F && (F.architecture = 64, F.family = F.family.replace(RegExp(" *" + A), "")), E && (/\bWOW64\b/i.test(u) || U && /\w(?:86|32)$/.test(D.cpuClass || D.platform) && !/\bWin64; x64\b/i.test(u)) &&
            y.unshift("32-bit")) : F && /^OS X/.test(F.family) && "Chrome" == E && 39 <= parseFloat(C) && (F.architecture = 64);
        u || (u = null);
        t = {};
        t.description = u;
        t.layout = H && H[0];
        t.manufacturer = Q;
        t.name = E;
        t.prerelease = X;
        t.product = I;
        t.ua = u;
        t.version = E && C;
        t.os = F || {
            architecture: null,
            family: null,
            version: null,
            toString: function() {
                return "null"
            }
        };
        t.parse = l;
        t.toString = function() {
            return this.description || ""
        };
        t.version && y.unshift(C);
        t.name && y.unshift(E);
        F && E && (F != String(F).split(" ")[0] || F != E.split(" ")[0] && !I) && y.push(I ? "(" + F + ")" : "on " +
            F);
        y.length && (t.description = y.join(" "));
        return t
    }
    var k = {
            "function": !0,
            object: !0
        },
        m = k[typeof window] && window || this,
        p = k[typeof exports] && exports;
    k = k[typeof module] && module && !module.nodeType && module;
    var n = p && k && "object" == typeof global && global;
    !n || n.global !== n && n.window !== n && n.self !== n || (m = n);
    var r = Math.pow(2, 53) - 1,
        z = /\bOpera/;
    n = Object.prototype;
    var w = n.hasOwnProperty,
        v = n.toString,
        B = l();
    "function" == typeof define && "object" == typeof define.amd && define.amd ? (m.platform = B, define(function() {
            return B
        })) : p &&
        k ? e(B, function(u, x) {
            p[x] = u
        }) : m.platform = B
}).call(this);

function buildIOSMeta() {
    for (var a = [{
            name: "viewport",
            content: "width=device-width, height=device-height, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no"
        }, {
            name: "apple-mobile-web-app-capable",
            content: "yes"
        }, {
            name: "apple-mobile-web-app-status-bar-style",
            content: "black"
        }], d = 0; d < a.length; d++) {
        var b = document.createElement("meta");
        b.name = a[d].name;
        b.content = a[d].content;
        var e = window.document.head.querySelector('meta[name="' + b.name + '"]');
        e && e.parentNode.removeChild(e);
        window.document.head.appendChild(b)
    }
}

function hideIOSFullscreenPanel() {
    jQuery(".xxx-ios-fullscreen-message").css("display", "none");
    jQuery(".xxx-ios-fullscreen-scroll").css("display", "none");
    jQuery(".xxx-game-iframe-full").removeClass("xxx-game-iframe-iphone-se")
}

function buildIOSFullscreenPanel() {
    jQuery("body").append('<div class="xxx-ios-fullscreen-message"><div class="xxx-ios-fullscreen-swipe"></div></div><div class="xxx-ios-fullscreen-scroll"></div>')
}

function showIOSFullscreenPanel() {
    jQuery(".xxx-ios-fullscreen-message").css("display", "block");
    jQuery(".xxx-ios-fullscreen-scroll").css("display", "block")
}

function __iosResize() {
    window.scrollTo(0, 0);
    console.log(window.devicePixelRatio);
    console.log(window.innerWidth);
    console.log(window.innerHeight);
    if ("iPhone" === platform.product) switch (window.devicePixelRatio) {
        case 2:
            switch (window.innerWidth) {
                case 568:
                    320 !== window.innerHeight && jQuery(".xxx-game-iframe-full").addClass("xxx-game-iframe-iphone-se");
                    break;
                case 667:
                    375 === window.innerHeight ? hideIOSFullscreenPanel() : showIOSFullscreenPanel();
                    break;
                case 808:
                    414 === window.innerHeight ? hideIOSFullscreenPanel() : showIOSFullscreenPanel();
                    break;
                default:
                    hideIOSFullscreenPanel()
            }
            break;
        case 3:
            switch (window.innerWidth) {
                case 736:
                    414 === window.innerHeight ? hideIOSFullscreenPanel() : showIOSFullscreenPanel();
                    break;
                case 724:
                    375 === window.innerHeight ? hideIOSFullscreenPanel() : showIOSFullscreenPanel();
                    break;
                case 808:
                    414 === window.innerHeight ? hideIOSFullscreenPanel() : showIOSFullscreenPanel();
                    break;
                default:
                    hideIOSFullscreenPanel()
            }
            break;
        default:
            hideIOSFullscreenPanel()
    }
}

function iosResize() {
    __iosResize();
    setTimeout(function() {
        __iosResize()
    }, 500)
}

function iosInIframe() {
    try {
        return window.self !== window.top
    } catch (a) {
        return !0
    }
}

function isIOSLessThen13() {
    var a = platform.os,
        d = a.family.toLowerCase();
    a = parseFloat(a.version);
    return "ios" === d && 13 > a ? !0 : !1
}
$(document).ready(function() {
    platform && "iPhone" === platform.product && "safari" === platform.name.toLowerCase() && isIOSLessThen13() && !iosInIframe() && (buildIOSFullscreenPanel(), buildIOSMeta())
});
jQuery(window).resize(function() {
    platform && "iPhone" === platform.product && "safari" === platform.name.toLowerCase() && isIOSLessThen13() && !iosInIframe() && iosResize()
});
(function() {
    var a = "undefined" !== typeof window && "undefined" !== typeof window.document ? window.document : {},
        d = "undefined" !== typeof module && module.exports,
        b = function() {
            for (var f, g = ["requestFullscreen exitFullscreen fullscreenElement fullscreenEnabled fullscreenchange fullscreenerror".split(" "), "webkitRequestFullscreen webkitExitFullscreen webkitFullscreenElement webkitFullscreenEnabled webkitfullscreenchange webkitfullscreenerror".split(" "), "webkitRequestFullScreen webkitCancelFullScreen webkitCurrentFullScreenElement webkitCancelFullScreen webkitfullscreenchange webkitfullscreenerror".split(" "),
                    "mozRequestFullScreen mozCancelFullScreen mozFullScreenElement mozFullScreenEnabled mozfullscreenchange mozfullscreenerror".split(" "), "msRequestFullscreen msExitFullscreen msFullscreenElement msFullscreenEnabled MSFullscreenChange MSFullscreenError".split(" ")
                ], h = 0, l = g.length, k = {}; h < l; h++)
                if ((f = g[h]) && f[1] in a) {
                    for (h = 0; h < f.length; h++) k[g[0][h]] = f[h];
                    return k
                }
            return !1
        }(),
        e = {
            change: b.fullscreenchange,
            error: b.fullscreenerror
        },
        c = {
            request: function(f) {
                return new Promise(function(g, h) {
                    var l = function() {
                        this.off("change",
                            l);
                        g()
                    }.bind(this);
                    this.on("change", l);
                    f = f || a.documentElement;
                    Promise.resolve(f[b.requestFullscreen]())["catch"](h)
                }.bind(this))
            },
            exit: function() {
                return new Promise(function(f, g) {
                    if (this.isFullscreen) {
                        var h = function() {
                            this.off("change", h);
                            f()
                        }.bind(this);
                        this.on("change", h);
                        Promise.resolve(a[b.exitFullscreen]())["catch"](g)
                    } else f()
                }.bind(this))
            },
            toggle: function(f) {
                return this.isFullscreen ? this.exit() : this.request(f)
            },
            onchange: function(f) {
                this.on("change", f)
            },
            onerror: function(f) {
                this.on("error", f)
            },
            on: function(f, g) {
                var h = e[f];
                h && a.addEventListener(h, g, !1)
            },
            off: function(f, g) {
                var h = e[f];
                h && a.removeEventListener(h, g, !1)
            },
            raw: b
        };
    b ? (Object.defineProperties(c, {
        isFullscreen: {
            get: function() {
                return !!a[b.fullscreenElement]
            }
        },
        element: {
            enumerable: !0,
            get: function() {
                return a[b.fullscreenElement]
            }
        },
        isEnabled: {
            enumerable: !0,
            get: function() {
                return !!a[b.fullscreenEnabled]
            }
        }
    }), d ? module.exports = c : window.screenfull = c) : d ? module.exports = {
        isEnabled: !1
    } : window.screenfull = {
        isEnabled: !1
    }
})();
var s_iScaleFactor = 1,
    s_bIsIphone = !1,
    s_iOffsetX, s_iOffsetY, s_bFocus = !0;
(function(a) {
    (jQuery.browser = jQuery.browser || {}).mobile = /android|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(ad|hone|od)|iris|kindle|lge |maemo|midp|mmp|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|symbian|tablet|treo|up\.(browser|link)|vodafone|wap|webos|windows (ce|phone)|xda|xiino/i.test(a) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|e\-|e\/|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(di|rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|xda(\-|2|g)|yas\-|your|zeto|zte\-/i.test(a.substr(0, 4))
})(navigator.userAgent ||
    navigator.vendor || window.opera);
$(window).resize(function() {
    sizeHandler()
});

function trace(a) {
    console.log(a)
}

function getSize(a) {
    var d = a.toLowerCase(),
        b = window.document,
        e = b.documentElement;
    if (void 0 === window["inner" + a]) a = e["client" + a];
    else if (window["inner" + a] != e["client" + a]) {
        var c = b.createElement("body");
        c.id = "vpw-test-b";
        c.style.cssText = "overflow:scroll";
        var f = b.createElement("div");
        f.id = "vpw-test-d";
        f.style.cssText = "position:absolute;top:-1000px";
        f.innerHTML = "<style>@media(" + d + ":" + e["client" + a] + "px){body#vpw-test-b div#vpw-test-d{" + d + ":7px!important}}</style>";
        c.appendChild(f);
        e.insertBefore(c, b.head);
        a = 7 == f["offset" + a] ? e["client" + a] : window["inner" + a];
        e.removeChild(c)
    } else a = window["inner" + a];
    return a
}
window.addEventListener("orientationchange", onOrientationChange);

function onOrientationChange() {
    window.matchMedia("(orientation: portrait)").matches && sizeHandler();
    window.matchMedia("(orientation: landscape)").matches && sizeHandler()
}

function isChrome() {
    return /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor)
}

function isMobile() {
    return isIpad() ? !0 : jQuery.browser.mobile
}

function isIpad() {
    var a = -1 !== navigator.userAgent.toLowerCase().indexOf("ipad");
    return !a && navigator.userAgent.match(/Mac/) && navigator.maxTouchPoints && 2 < navigator.maxTouchPoints ? !0 : a
}

function isIOS() {
    for (var a = "iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";"); a.length;)
        if (navigator.platform === a.pop()) return s_bIsIphone = !0;
    return s_bIsIphone = !1
}

function getIOSWindowHeight() {
    return document.documentElement.clientWidth / window.innerWidth * window.innerHeight
}

function getHeightOfIOSToolbars() {
    var a = (0 === window.orientation ? screen.height : screen.width) - getIOSWindowHeight();
    return 1 < a ? a : 0
}

function sizeHandler() {
    window.scrollTo(0, 1);
    if ($("#canvas")) {
        var a = null !== platform.name && "safari" === platform.name.toLowerCase() ? getIOSWindowHeight() : getSize("Height");
        var d = getSize("Width");
        s_bFocus && _checkOrientation(d, a);
        var b = Math.min(a / CANVAS_HEIGHT, d / CANVAS_WIDTH),
            e = Math.round(CANVAS_WIDTH * b);
        b = Math.round(CANVAS_HEIGHT * b);
        if (b < a) {
            var c = a - b;
            b += c;
            e += CANVAS_WIDTH / CANVAS_HEIGHT * c
        } else e < d && (c = d - e, e += c, b += CANVAS_HEIGHT / CANVAS_WIDTH * c);
        c = a / 2 - b / 2;
        var f = d / 2 - e / 2,
            g = CANVAS_WIDTH / e;
        if (f * g < -EDGEBOARD_X ||
            c * g < -EDGEBOARD_Y) b = Math.min(a / (CANVAS_HEIGHT - 2 * EDGEBOARD_Y), d / (CANVAS_WIDTH - 2 * EDGEBOARD_X)), e = Math.round(CANVAS_WIDTH * b), b = Math.round(CANVAS_HEIGHT * b), c = (a - b) / 2, f = (d - e) / 2, g = CANVAS_WIDTH / e;
        s_iOffsetX = -1 * f * g;
        s_iOffsetY = -1 * c * g;
        0 <= c && (s_iOffsetY = 0);
        0 <= f && (s_iOffsetX = 0);
        null !== s_oInterface && s_oInterface.refreshButtonPos();
        null !== s_oMenu && s_oMenu.refreshButtonPos();
        null !== s_oSelectPlayers && s_oSelectPlayers.refreshButtonPos();
        $("#canvas").css("width", e + "px");
        $("#canvas").css("height", b + "px");
        0 > c || (c = (a -
            b) / 2);
        $("#canvas").css("top", c + "px");
        $("#canvas").css("left", f + "px");
        fullscreenHandler()
    }
}

function _checkOrientation(a, d) {
    s_bMobile && ENABLE_CHECK_ORIENTATION && (a > d ? "landscape" === $(".orientation-msg-container").attr("data-orientation") ? ($(".orientation-msg-container").css("display", "none"), s_oMain.startUpdate()) : ($(".orientation-msg-container").css("display", "block"), s_oMain.stopUpdate()) : "portrait" === $(".orientation-msg-container").attr("data-orientation") ? ($(".orientation-msg-container").css("display", "none"), s_oMain.startUpdate()) : ($(".orientation-msg-container").css("display", "block"),
        s_oMain.stopUpdate()))
}

function playSound(a, d, b) {
    return !1 === DISABLE_SOUND_MOBILE || !1 === s_bMobile ? (s_aSounds[a].play(), s_aSounds[a].volume(d), s_aSounds[a].loop(b), s_aSounds[a]) : null
}

function stopSound(a) {
    !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || s_aSounds[a].stop()
}

function setVolume(a, d) {
    !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || s_aSounds[a].volume(d)
}

function setMute(a, d) {
    !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || s_aSounds[a].mute(d)
}

function createBitmap(a, d, b) {
    var e = new createjs.Bitmap(a),
        c = new createjs.Shape;
    d && b ? c.graphics.beginFill("#fff").drawRect(0, 0, d, b) : c.graphics.beginFill("#ff0").drawRect(0, 0, a.width, a.height);
    e.hitArea = c;
    return e
}

function createSprite(a, d, b, e, c, f) {
    a = null !== d ? new createjs.Sprite(a, d) : new createjs.Sprite(a);
    d = new createjs.Shape;
    d.graphics.beginFill("#000000").drawRect(-b, -e, c, f);
    a.hitArea = d;
    return a
}

function pad(a, d, b) {
    a += "";
    return a.length >= d ? a : Array(d - a.length + 1).join(b || "0") + a
}

function linearFunction(a, d, b, e, c) {
    return (a - d) * (c - e) / (b - d) + e
}

function randomFloatBetween(a, d, b) {
    "undefined" === typeof b && (b = 2);
    return parseFloat(Math.min(a + Math.random() * (d - a), d).toFixed(b))
}

function rotateVector2D(a, d) {
    var b = d.getX() * Math.cos(a) + d.getY() * Math.sin(a),
        e = d.getX() * -Math.sin(a) + d.getY() * Math.cos(a);
    d.set(b, e)
}

function tweenVectorsOnX(a, d, b) {
    return a + b * (d - a)
}

function shuffle(a) {
    for (var d = a.length, b, e; 0 !== d;) e = Math.floor(Math.random() * d), --d, b = a[d], a[d] = a[e], a[e] = b;
    return a
}

function bubbleSort(a) {
    do {
        var d = !1;
        for (var b = 0; b < a.length - 1; b++) a[b] > a[b + 1] && (d = a[b], a[b] = a[b + 1], a[b + 1] = d, d = !0)
    } while (d)
}

function compare(a, d) {
    return a.index > d.index ? -1 : a.index < d.index ? 1 : 0
}

function CircularList(a, d) {
    this.arr = a;
    this.currentIndex = d || 0
}
CircularList.prototype._getNextIndex = function() {
    var a = this.currentIndex;
    return a < this.arr.length - 1 ? a + 1 : 0
};
CircularList.prototype._getPrevIndex = function() {
    var a = this.currentIndex,
        d = this.arr;
    return 0 < a ? a - 1 : d.length - 1
};
CircularList.prototype.getNext = function() {
    return this.arr[this._getNextIndex()]
};
CircularList.prototype.getPrev = function() {
    return this.arr[this._getPrevIndex()]
};
CircularList.prototype.next = function() {
    this.currentIndex = this._getNextIndex();
    return this.current()
};
CircularList.prototype.prev = function() {
    this.currentIndex = this._getPrevIndex();
    return this.current()
};
CircularList.prototype.current = function() {
    return this.arr[this.currentIndex]
};
CircularList.prototype.removeElement = function(a) {
    a = this.arr.indexOf(a); - 1 < a && this.arr.splice(a, 1)
};
CircularList.prototype.getArray = function() {
    return this.arr
};
CircularList.prototype.setCurrent = function(a) {
    a = this.arr.indexOf(a);
    return -1 < a ? (this.currentIndex = a, this.current()) : null
};

function easeLinear(a, d, b, e) {
    return b * a / e + d
}

function easeInQuad(a, d, b, e) {
    return b * (a /= e) * a + d
}

function easeInSine(a, d, b, e) {
    return -b * Math.cos(a / e * (Math.PI / 2)) + b + d
}

function easeInCubic(a, d, b, e) {
    return b * (a /= e) * a * a + d
}

function getTrajectoryPoint(a, d) {
    var b = new createjs.Point,
        e = (1 - a) * (1 - a),
        c = a * a;
    b.x = e * d.start.x + 2 * (1 - a) * a * d.traj.x + c * d.end.x;
    b.y = e * d.start.y + 2 * (1 - a) * a * d.traj.y + c * d.end.y;
    return b
}

function indexOfMax(a) {
    if (0 === a.length) return -1;
    for (var d = a[0], b = 0, e = 1; e < a.length; e++) a[e] > d && (b = e, d = a[e]);
    return b
}

function formatTime(a) {
    a /= 1E3;
    var d = Math.floor(a / 60);
    a = parseFloat(a - 60 * d).toFixed(1);
    var b = "";
    b = 10 > d ? b + ("0" + d + ":") : b + (d + ":");
    return 10 > a ? b + ("0" + a) : b + a
}

function degreesToRadians(a) {
    return a * Math.PI / 180
}

function checkRectCollision(a, d) {
    var b = getBounds(a, .9);
    var e = getBounds(d, .98);
    return calculateIntersection(b, e)
}

function calculateIntersection(a, d) {
    var b, e, c, f;
    var g = a.x + (b = a.width / 2);
    var h = a.y + (e = a.height / 2);
    var l = d.x + (c = d.width / 2);
    var k = d.y + (f = d.height / 2);
    g = Math.abs(g - l) - (b + c);
    h = Math.abs(h - k) - (e + f);
    return 0 > g && 0 > h ? (g = Math.min(Math.min(a.width, d.width), -g), h = Math.min(Math.min(a.height, d.height), -h), {
        x: Math.max(a.x, d.x),
        y: Math.max(a.y, d.y),
        width: g,
        height: h,
        rect1: a,
        rect2: d
    }) : null
}

function getBounds(a, d) {
    var b = {
        x: Infinity,
        y: Infinity,
        width: 0,
        height: 0
    };
    if (a instanceof createjs.Container) {
        b.x2 = -Infinity;
        b.y2 = -Infinity;
        var e = a.children,
            c = e.length,
            f;
        for (f = 0; f < c; f++) {
            var g = getBounds(e[f], 1);
            g.x < b.x && (b.x = g.x);
            g.y < b.y && (b.y = g.y);
            g.x + g.width > b.x2 && (b.x2 = g.x + g.width);
            g.y + g.height > b.y2 && (b.y2 = g.y + g.height)
        }
        Infinity == b.x && (b.x = 0);
        Infinity == b.y && (b.y = 0);
        Infinity == b.x2 && (b.x2 = 0);
        Infinity == b.y2 && (b.y2 = 0);
        b.width = b.x2 - b.x;
        b.height = b.y2 - b.y;
        delete b.x2;
        delete b.y2
    } else {
        if (a instanceof createjs.Bitmap) {
            c =
                a.sourceRect || a.image;
            f = c.width * d;
            var h = c.height * d
        } else if (a instanceof createjs.Sprite)
            if (a.spriteSheet._frames && a.spriteSheet._frames[a.currentFrame] && a.spriteSheet._frames[a.currentFrame].image) {
                c = a.spriteSheet.getFrame(a.currentFrame);
                f = c.rect.width;
                h = c.rect.height;
                e = c.regX;
                var l = c.regY
            } else b.x = a.x || 0, b.y = a.y || 0;
        else b.x = a.x || 0, b.y = a.y || 0;
        e = e || 0;
        f = f || 0;
        l = l || 0;
        h = h || 0;
        b.regX = e;
        b.regY = l;
        c = a.localToGlobal(0 - e, 0 - l);
        g = a.localToGlobal(f - e, h - l);
        f = a.localToGlobal(f - e, 0 - l);
        e = a.localToGlobal(0 - e, h - l);
        b.x =
            Math.min(Math.min(Math.min(c.x, g.x), f.x), e.x);
        b.y = Math.min(Math.min(Math.min(c.y, g.y), f.y), e.y);
        b.width = Math.max(Math.max(Math.max(c.x, g.x), f.x), e.x) - b.x;
        b.height = Math.max(Math.max(Math.max(c.y, g.y), f.y), e.y) - b.y
    }
    return b
}

function NoClickDelay(a) {
    this.element = a;
    window.Touch && this.element.addEventListener("touchstart", this, !1)
}

function shuffle(a) {
    for (var d = a.length, b, e; 0 < d;) e = Math.floor(Math.random() * d), d--, b = a[d], a[d] = a[e], a[e] = b;
    return a
}
NoClickDelay.prototype = {
    handleEvent: function(a) {
        switch (a.type) {
            case "touchstart":
                this.onTouchStart(a);
                break;
            case "touchmove":
                this.onTouchMove(a);
                break;
            case "touchend":
                this.onTouchEnd(a)
        }
    },
    onTouchStart: function(a) {
        a.preventDefault();
        this.moved = !1;
        this.element.addEventListener("touchmove", this, !1);
        this.element.addEventListener("touchend", this, !1)
    },
    onTouchMove: function(a) {
        this.moved = !0
    },
    onTouchEnd: function(a) {
        this.element.removeEventListener("touchmove", this, !1);
        this.element.removeEventListener("touchend",
            this, !1);
        if (!this.moved) {
            a = document.elementFromPoint(a.changedTouches[0].clientX, a.changedTouches[0].clientY);
            3 == a.nodeType && (a = a.parentNode);
            var d = document.createEvent("MouseEvents");
            d.initEvent("click", !0, !0);
            a.dispatchEvent(d)
        }
    }
};
(function() {
    function a(b) {
        var e = {
            focus: "visible",
            focusin: "visible",
            pageshow: "visible",
            blur: "hidden",
            focusout: "hidden",
            pagehide: "hidden"
        };
        b = b || window.event;
        b.type in e ? document.body.className = e[b.type] : (document.body.className = this[d] ? "hidden" : "visible", "hidden" === document.body.className ? (s_oMain.stopUpdate(), s_bFocus = !1) : (s_oMain.startUpdate(), s_bFocus = !0))
    }
    var d = "hidden";
    d in document ? document.addEventListener("visibilitychange", a) : (d = "mozHidden") in document ? document.addEventListener("mozvisibilitychange",
        a) : (d = "webkitHidden") in document ? document.addEventListener("webkitvisibilitychange", a) : (d = "msHidden") in document ? document.addEventListener("msvisibilitychange", a) : "onfocusin" in document ? document.onfocusin = document.onfocusout = a : window.onpageshow = window.onpagehide = window.onfocus = window.onblur = a
})();

function ctlArcadeResume() {
    null !== s_oMain && s_oMain.startUpdate()
}

function ctlArcadePause() {
    null !== s_oMain && s_oMain.stopUpdate()
}

function getParamValue(a) {
    for (var d = window.location.search.substring(1).split("&"), b = 0; b < d.length; b++) {
        var e = d[b].split("=");
        if (e[0] == a) return e[1]
    }
}

function fullscreenHandler() {
    ENABLE_FULLSCREEN && screenfull.isEnabled && (s_bFullscreen = screenfull.isFullscreen, null !== s_oInterface && s_oInterface.resetFullscreenBut(), null !== s_oMenu && s_oMenu.resetFullscreenBut(), null !== s_oSelectPlayers && s_oSelectPlayers.resetFullscreenBut())
}
if (screenfull.isEnabled) screenfull.on("change", function() {
    s_bFullscreen = screenfull.isFullscreen;
    null !== s_oInterface && s_oInterface.resetFullscreenBut();
    null !== s_oMenu && s_oMenu.resetFullscreenBut();
    null !== s_oSelectPlayers && s_oSelectPlayers.resetFullscreenBut()
});

function CSpriteLibrary() {
    var a = {},
        d, b, e, c, f, g;
    this.init = function(h, l, k) {
        d = {};
        e = b = 0;
        c = h;
        f = l;
        g = k
    };
    this.addSprite = function(h, l) {
        if (!a.hasOwnProperty(h)) {
            var k = new Image;
            a[h] = d[h] = {
                szPath: l,
                oSprite: k,
                bLoaded: !1
            };
            b++
        }
    };
    this.getSprite = function(h) {
        return a.hasOwnProperty(h) ? a[h].oSprite : null
    };
    this._onSpritesLoaded = function() {
        b = 0;
        f.call(g)
    };
    this._onSpriteLoaded = function() {
        c.call(g);
        ++e === b && this._onSpritesLoaded()
    };
    this.loadSprites = function() {
        for (var h in d) d[h].oSprite.oSpriteLibrary = this, d[h].oSprite.szKey =
            h, d[h].oSprite.onload = function() {
                this.oSpriteLibrary.setLoaded(this.szKey);
                this.oSpriteLibrary._onSpriteLoaded(this.szKey)
            }, d[h].oSprite.onerror = function(l) {
                var k = l.currentTarget;
                setTimeout(function() {
                    d[k.szKey].oSprite.src = d[k.szKey].szPath
                }, 500)
            }, d[h].oSprite.src = d[h].szPath
    };
    this.setLoaded = function(h) {
        a[h].bLoaded = !0
    };
    this.isLoaded = function(h) {
        return a[h].bLoaded
    };
    this.getNumSprites = function() {
        return b
    }
}

function CTextButton(a, d, b, e, c, f, g, h) {
    var l, k, m, p, n, r, z, w, v, B, u, x;
    this._init = function(q, t, y, D, C, L, G, K) {
        l = !1;
        p = [];
        n = [];
        x = createBitmap(y);
        k = y.width;
        m = y.height;
        var N = Math.ceil(G / 20);
        B = new createjs.Text(D, G + "px " + C, "#000000");
        var R = B.getBounds();
        B.textAlign = "center";
        B.lineWidth = .9 * k;
        B.textBaseline = "alphabetic";
        B.x = y.width / 2 + N;
        B.y = Math.floor(y.height / 2) + R.height / 3 + N;
        u = new createjs.Text(D, G + "px " + C, L);
        u.textAlign = "center";
        u.textBaseline = "alphabetic";
        u.lineWidth = .9 * k;
        u.x = y.width / 2;
        u.y = Math.floor(y.height /
            2) + R.height / 3;
        v = new createjs.Container;
        v.x = q;
        v.y = t;
        v.regX = y.width / 2;
        v.regY = y.height / 2;
        s_bMobile || (v.cursor = "pointer");
        v.addChild(x, B, u);
        !1 !== K && s_oStage.addChild(v);
        this._initListener()
    };
    this.unload = function() {
        v.off("mousedown", z);
        v.off("pressup", w);
        s_oStage.removeChild(v)
    };
    this.setVisible = function(q) {
        v.visible = q
    };
    this.setAlign = function(q) {
        u.textAlign = q;
        B.textAlign = q
    };
    this.enable = function() {
        l = !1;
        x.filters = [];
        x.cache(0, 0, k, m)
    };
    this.disable = function() {
        l = !0;
        var q = (new createjs.ColorMatrix).adjustSaturation(-100).adjustBrightness(40);
        x.filters = [new createjs.ColorMatrixFilter(q)];
        x.cache(0, 0, k, m)
    };
    this._initListener = function() {
        z = v.on("mousedown", this.buttonDown);
        w = v.on("pressup", this.buttonRelease)
    };
    this.addEventListener = function(q, t, y) {
        p[q] = t;
        n[q] = y
    };
    this.addEventListenerWithParams = function(q, t, y, D) {
        p[q] = t;
        n[q] = y;
        r = D
    };
    this.buttonRelease = function() {
        l || (playSound("click", 1, !1), v.scaleX = 1, v.scaleY = 1, p[ON_MOUSE_UP] && p[ON_MOUSE_UP].call(n[ON_MOUSE_UP], r))
    };
    this.buttonDown = function() {
        l || (v.scaleX = .9, v.scaleY = .9, p[ON_MOUSE_DOWN] && p[ON_MOUSE_DOWN].call(n[ON_MOUSE_DOWN]))
    };
    this.setPosition = function(q, t) {
        v.x = q;
        v.y = t
    };
    this.changeText = function(q) {
        u.text = q;
        B.text = q
    };
    this.setX = function(q) {
        v.x = q
    };
    this.setY = function(q) {
        v.y = q
    };
    this.getButtonImage = function() {
        return v
    };
    this.getX = function() {
        return v.x
    };
    this.getY = function() {
        return v.y
    };
    this.getSprite = function() {
        return v
    };
    this._init(a, d, b, e, c, f, g, h);
    return this
}

function CToggle(a, d, b, e, c) {
    var f, g, h, l, k, m, p;
    this._init = function(n, r, z, w, v) {
        g = [];
        h = [];
        var B = new createjs.SpriteSheet({
            images: [z],
            frames: {
                width: z.width / 2,
                height: z.height,
                regX: z.width / 2 / 2,
                regY: z.height / 2
            },
            animations: {
                state_true: [0],
                state_false: [1]
            }
        });
        f = w;
        p = createSprite(B, "state_" + f, z.width / 2 / 2, z.height / 2, z.width / 2, z.height);
        p.x = n;
        p.y = r;
        p.stop();
        p.cursor = "pointer";
        v.addChild(p);
        this._initListener()
    };
    this.unload = function() {
        p.off("mousedown", l);
        p.off("pressup", k);
        c.removeChild(p)
    };
    this._initListener =
        function() {
            l = p.on("mousedown", this.buttonDown);
            k = p.on("pressup", this.buttonRelease)
        };
    this.addEventListener = function(n, r, z, w) {
        g[n] = r;
        h[n] = z;
        m = w
    };
    this.setActive = function(n) {
        f = n;
        p.gotoAndStop("state_" + f)
    };
    this.buttonRelease = function() {
        p.scaleX = 1;
        p.scaleY = 1;
        playSound("click", 1, !1);
        f = !f;
        p.gotoAndStop("state_" + f);
        g[ON_MOUSE_UP] && g[ON_MOUSE_UP].call(h[ON_MOUSE_UP], m)
    };
    this.buttonDown = function() {
        p.scaleX = .9;
        p.scaleY = .9;
        g[ON_MOUSE_DOWN] && g[ON_MOUSE_DOWN].call(h[ON_MOUSE_DOWN], m)
    };
    this.setPosition = function(n,
        r) {
        p.x = n;
        p.y = r
    };
    this._init(a, d, b, e, c)
}

function CGfxButton(a, d, b, e) {
    var c, f, g, h, l, k, m;
    this._init = function(n, r, z, w) {
        c = !1;
        f = 1;
        g = [];
        h = [];
        m = createBitmap(z);
        m.x = n;
        m.y = r;
        m.scaleX = m.scaleY = f;
        m.regX = z.width / 2;
        m.regY = z.height / 2;
        m.cursor = "pointer";
        w.addChild(m);
        this._initListener()
    };
    this.unload = function() {
        m.off("mousedown", l);
        m.off("pressup", k);
        e.removeChild(m)
    };
    this.setVisible = function(n) {
        m.visible = n
    };
    this.setClickable = function(n) {
        c = !n
    };
    this._initListener = function() {
        l = m.on("mousedown", this.buttonDown);
        k = m.on("pressup", this.buttonRelease)
    };
    this.addEventListener =
        function(n, r, z) {
            g[n] = r;
            h[n] = z
        };
    this.buttonRelease = function() {
        c || (m.scaleX = f, m.scaleY = f, g[ON_MOUSE_UP] && g[ON_MOUSE_UP].call(h[ON_MOUSE_UP]))
    };
    this.buttonDown = function() {
        c || (m.scaleX = .9 * f, m.scaleY = .9 * f, playSound("click", 1, !1), g[ON_MOUSE_DOWN] && g[ON_MOUSE_DOWN].call(h[ON_MOUSE_DOWN]))
    };
    this.pulseAnimation = function() {
        createjs.Tween.get(m).to({
            scaleX: .9 * f,
            scaleY: .9 * f
        }, 850, createjs.Ease.quadOut).to({
            scaleX: f,
            scaleY: f
        }, 650, createjs.Ease.quadIn).call(function() {
            p.pulseAnimation()
        })
    };
    this.trembleAnimation =
        function() {
            createjs.Tween.get(m).to({
                rotation: 10
            }, 75, createjs.Ease.quadOut).to({
                rotation: -10
            }, 140, createjs.Ease.quadIn).to({
                rotation: 0
            }, 75, createjs.Ease.quadIn).call(function() {
                p.trembleAnimation()
            })
        };
    this.removeAnimation = function() {
        m.scale = f;
        m.rotation = 0;
        createjs.Tween.removeTweens(m)
    };
    this.setPosition = function(n, r) {
        m.x = n;
        m.y = r
    };
    this.setX = function(n) {
        m.x = n
    };
    this.setY = function(n) {
        m.y = n
    };
    this.setImage = function(n) {
        m.image = n
    };
    this.getButtonImage = function() {
        return m
    };
    this.getX = function() {
        return m.x
    };
    this.getY = function() {
        return m.y
    };
    var p = this;
    this._init(a, d, b, e);
    return this
}
CTLText.prototype = {
    constructor: CTLText,
    __autofit: function() {
        if (this._bFitText) {
            for (var a = this._iFontSize;
                (this._oText.getBounds().height > this._iHeight - 2 * this._iPaddingV || this._oText.getBounds().width > this._iWidth - 2 * this._iPaddingH) && !(a--, this._oText.font = a + "px " + this._szFont, this._oText.lineHeight = Math.round(a * this._fLineHeightFactor), this.__updateY(), this.__verticalAlign(), 8 > a););
            this._iFontSize = a
        }
    },
    __verticalAlign: function() {
        if (this._bVerticalAlign) {
            var a = this._oText.getBounds().height;
            this._oText.y -=
                (a - this._iHeight) / 2 + this._iPaddingV
        }
    },
    __updateY: function() {
        this._oText.y = this._y + this._iPaddingV;
        switch (this._oText.textBaseline) {
            case "middle":
                this._oText.y += this._oText.lineHeight / 2 + (this._iFontSize * this._fLineHeightFactor - this._iFontSize)
        }
    },
    __createText: function(a) {
        this._bDebug && (this._oDebugShape = new createjs.Shape, this._oDebugShape.graphics.beginFill("rgba(255,0,0,0.5)").drawRect(0, 0, this._iWidth, this._iHeight), this._oDebugShape.x = this._x, this._oDebugShape.y = this._y, this._oContainer.addChild(this._oDebugShape));
        this._oText = new createjs.Text(a, this._iFontSize + "px " + this._szFont, this._szColor);
        this._oText.textBaseline = "middle";
        this._oText.lineHeight = Math.round(this._iFontSize * this._fLineHeightFactor);
        this._oText.textAlign = this._szAlign;
        this._oText.lineWidth = this._bMultiline ? this._iWidth - 2 * this._iPaddingH : null;
        switch (this._szAlign) {
            case "center":
                this._oText.x = this._x + this._iWidth / 2;
                break;
            case "left":
                this._oText.x = this._x + this._iPaddingH;
                break;
            case "right":
                this._oText.x = this._x + this._iWidth - this._iPaddingH
        }
        this._oContainer.addChild(this._oText);
        this.refreshText(a)
    },
    setVerticalAlign: function(a) {
        this._bVerticalAlign = a
    },
    setOutline: function(a) {
        null !== this._oText && (this._oText.outline = a)
    },
    setShadow: function(a, d, b, e) {
        null !== this._oText && (this._oText.shadow = new createjs.Shadow(a, d, b, e))
    },
    setColor: function(a) {
        this._oText.color = a
    },
    setAlpha: function(a) {
        this._oText.alpha = a
    },
    setAlign: function(a) {
        this._oText.textAlign = a
    },
    removeTweens: function() {
        createjs.Tween.removeTweens(this._oText)
    },
    getText: function() {
        return this._oText
    },
    getX: function() {
        return this._x
    },
    getY: function() {
        return this._y
    },
    getFontSize: function() {
        return this._iFontSize
    },
    setY: function(a) {
        this._y = a;
        this._oText.y = this._y
    },
    setPos: function(a, d) {
        this._x = a;
        this._y = d;
        this._oText.x = this._x;
        this._oText.y = this._y;
        if (this._bDebug) {
            this._oContainer.removeChild(this._oDebugShape);
            var b = "left" === this._oText.textAlign ? 0 : -this._iWidth;
            this._oDebugShape = new createjs.Shape;
            this._oDebugShape.graphics.beginFill("rgba(255,0,0,0.5)").drawRect(b, 0, this._iWidth, this._iHeight);
            this._oDebugShape.x = this._x;
            this._oDebugShape.y =
                this._y;
            this._oContainer.addChild(this._oDebugShape)
        }
        this.__autofit();
        this.__updateY();
        this.__verticalAlign()
    },
    refreshText: function(a) {
        "" === a && (a = " ");
        null === this._oText && this.__createText(a);
        this._oText.text = a;
        this._oText.font = this._iFontSize + "px " + this._szFont;
        this._oText.lineHeight = Math.round(this._iFontSize * this._fLineHeightFactor);
        this.__autofit();
        this.__updateY();
        this.__verticalAlign()
    }
};

function CTLText(a, d, b, e, c, f, g, h, l, k, m, p, n, r, z, w, v) {
    this._oContainer = a;
    this._x = d;
    this._y = b;
    this._iWidth = e;
    this._iHeight = c;
    this._bMultiline = w;
    this._iFontSize = f;
    this._szAlign = g;
    this._szColor = h;
    this._szFont = l;
    this._iPaddingH = m;
    this._iPaddingV = p;
    this._bVerticalAlign = z;
    this._bFitText = r;
    this._bDebug = v;
    this._oDebugShape = null;
    this._fLineHeightFactor = k;
    this._oText = null;
    n && this.__createText(n)
}! function() {
    function a(c) {
        var f = c;
        if (e[f]) f = e[f];
        else {
            for (var g = f, h, l = [], k = 0; g;) {
                if (null !== (h = b.text.exec(g))) l.push(h[0]);
                else if (null !== (h = b.modulo.exec(g))) l.push("%");
                else if (null !== (h = b.placeholder.exec(g))) {
                    if (h[2]) {
                        k |= 1;
                        var m = [],
                            p = h[2],
                            n;
                        if (null !== (n = b.key.exec(p)))
                            for (m.push(n[1]);
                                "" !== (p = p.substring(n[0].length));)
                                if (null !== (n = b.key_access.exec(p))) m.push(n[1]);
                                else if (null !== (n = b.index_access.exec(p))) m.push(n[1]);
                        else throw new SyntaxError("[sprintf] failed to parse named argument key");
                        else throw new SyntaxError("[sprintf] failed to parse named argument key");
                        h[2] = m
                    } else k |= 2;
                    if (3 === k) throw Error("[sprintf] mixing positional and named placeholders is not (yet) supported");
                    l.push({
                        placeholder: h[0],
                        param_no: h[1],
                        keys: h[2],
                        sign: h[3],
                        pad_char: h[4],
                        align: h[5],
                        width: h[6],
                        precision: h[7],
                        type: h[8]
                    })
                } else throw new SyntaxError("[sprintf] unexpected placeholder");
                g = g.substring(h[0].length)
            }
            f = e[f] = l
        }
        g = arguments;
        h = 1;
        l = f.length;
        m = "";
        var r, z;
        for (p = 0; p < l; p++)
            if ("string" === typeof f[p]) m += f[p];
            else if ("object" === typeof f[p]) {
            n = f[p];
            if (n.keys)
                for (k = g[h], r = 0; r < n.keys.length; r++) {
                    if (void 0 == k) throw Error(a('[sprintf] Cannot access property "%s" of undefined value "%s"', n.keys[r], n.keys[r - 1]));
                    k = k[n.keys[r]]
                } else k = n.param_no ? g[n.param_no] : g[h++];
            b.not_type.test(n.type) && b.not_primitive.test(n.type) && k instanceof Function && (k = k());
            if (b.numeric_arg.test(n.type) && "number" !== typeof k && isNaN(k)) throw new TypeError(a("[sprintf] expecting number but found %T", k));
            b.number.test(n.type) && (z = 0 <= k);
            switch (n.type) {
                case "b":
                    k = parseInt(k, 10).toString(2);
                    break;
                case "c":
                    k = String.fromCharCode(parseInt(k, 10));
                    break;
                case "d":
                case "i":
                    k = parseInt(k, 10);
                    break;
                case "j":
                    k = JSON.stringify(k, null, n.width ? parseInt(n.width) : 0);
                    break;
                case "e":
                    k = n.precision ? parseFloat(k).toExponential(n.precision) : parseFloat(k).toExponential();
                    break;
                case "f":
                    k = n.precision ? parseFloat(k).toFixed(n.precision) : parseFloat(k);
                    break;
                case "g":
                    k = n.precision ? String(Number(k.toPrecision(n.precision))) : parseFloat(k);
                    break;
                case "o":
                    k = (parseInt(k,
                        10) >>> 0).toString(8);
                    break;
                case "s":
                    k = String(k);
                    k = n.precision ? k.substring(0, n.precision) : k;
                    break;
                case "t":
                    k = String(!!k);
                    k = n.precision ? k.substring(0, n.precision) : k;
                    break;
                case "T":
                    k = Object.prototype.toString.call(k).slice(8, -1).toLowerCase();
                    k = n.precision ? k.substring(0, n.precision) : k;
                    break;
                case "u":
                    k = parseInt(k, 10) >>> 0;
                    break;
                case "v":
                    k = k.valueOf();
                    k = n.precision ? k.substring(0, n.precision) : k;
                    break;
                case "x":
                    k = (parseInt(k, 10) >>> 0).toString(16);
                    break;
                case "X":
                    k = (parseInt(k, 10) >>> 0).toString(16).toUpperCase()
            }
            if (b.json.test(n.type)) m +=
                k;
            else {
                if (!b.number.test(n.type) || z && !n.sign) var w = "";
                else w = z ? "+" : "-", k = k.toString().replace(b.sign, "");
                r = n.pad_char ? "0" === n.pad_char ? "0" : n.pad_char.charAt(1) : " ";
                var v = n.width - (w + k).length;
                v = n.width ? 0 < v ? r.repeat(v) : "" : "";
                m += n.align ? w + k + v : "0" === r ? w + v + k : v + w + k
            }
        }
        return m
    }

    function d(c, f) {
        return a.apply(null, [c].concat(f || []))
    }
    var b = {
            not_string: /[^s]/,
            not_bool: /[^t]/,
            not_type: /[^T]/,
            not_primitive: /[^v]/,
            number: /[diefg]/,
            numeric_arg: /[bcdiefguxX]/,
            json: /[j]/,
            not_json: /[^j]/,
            text: /^[^\x25]+/,
            modulo: /^\x25{2}/,
            placeholder: /^\x25(?:([1-9]\d*)\$|\(([^)]+)\))?(\+)?(0|'[^$])?(-)?(\d+)?(?:\.(\d+))?([b-gijostTuvxX])/,
            key: /^([a-z_][a-z_\d]*)/i,
            key_access: /^\.([a-z_][a-z_\d]*)/i,
            index_access: /^\[(\d+)\]/,
            sign: /^[+-]/
        },
        e = Object.create(null);
    "undefined" !== typeof exports && (exports.sprintf = a, exports.vsprintf = d);
    "undefined" !== typeof window && (window.sprintf = a, window.vsprintf = d, "function" === typeof define && define.amd && define(function() {
        return {
            sprintf: a,
            vsprintf: d
        }
    }))
}();
var CCTLMultiplayerGui = function() {
    this._cssClassDomain = "ctl-multiplayer-";
    this._idCurDialog;
    this._idLoadingDialog;
    this._iMaxPlayersInRoom = 2;
    this._iStartNumPlayers = 3;
    try {
        var a = localStorage.getItem("nickname")
    } catch (d) {
        a = ""
    }
    this._szNickName = null === a || void 0 === a ? "" : a;
    jQuery(document).on("click", "." + this._cssClassDomain + "room-list li", function() {
        var d = jQuery(this).find("." + g_oCTLMultiplayer._cssClassDomain + "room-name").text(),
            b = jQuery(this).attr("data-accessible"),
            e = jQuery(this).attr("data-private");
        "false" !== b && (g_oCTLMultiplayer.closeCurrentDialog(), "true" === e ? g_oCTLMultiplayer.showTypeRoomPassword(d) : (g_oCTLMultiplayer.showLoading(TEXT_NETWORK_CONNECTING), on_ctl_multiplayer_join_room(d)))
    })
};
CCTLMultiplayerGui.prototype.refreshRoomList = function(a) {
    for (var d = "", b = 0; b < a.length; b++) d += '<li data-private="' + a[b]["private"] + '" data-accessible="' + a[b].accessible + '">', d += '<span class="' + this._cssClassDomain + 'room-name">', d += a[b].name, d += "</span>", d += '<span class="' + this._cssClassDomain + 'current-users">', d += a[b].curusers + "/" + a[b].maxusers, d += "</span>", d = !0 === a[b]["private"] ? d + ('<i class="' + this._cssClassDomain + 'icons-lock"></i>') : !1 === a[b].accessible ? d + ('<i class="' + this._cssClassDomain + 'icons-block"></i>') :
        d + ('<i class="' + this._cssClassDomain + 'icons-login"></i>'), d += "</li>";
    jQuery("." + this._cssClassDomain + "room-list").html(d)
};
CCTLMultiplayerGui.prototype.showRoomList = function(a) {
    var d = '<input type="text" placeholder="' + TEXT_SYS_FINDROOM + '" name="nickname" maxlength="60" value="" oninput="on_ctl_user_search(this.value)">';
    d += '<ul class="' + this._cssClassDomain + "list " + this._cssClassDomain + 'room-list">';
    d = d + '</ul><button onclick="on_ctl_multiplayer_refresh_room_list()" type="button" class="' + (this._cssClassDomain + "update " + this._cssClassDomain + 'btn-gray">');
    d += '<i class="' + this._cssClassDomain + 'icons-arrows-cw"></i>';
    d +=
        "<span>" + TEXT_SYS_UPDATE + "</span>";
    this._idCurDialog = this.showDialog(TEXT_SYS_MATCH_LIST, d + "</button>", [{
        txt: TEXT_SYS_QUICKMATCH,
        cb: "on_ctl_multiplayer_join_quick_match",
        classes: ""
    }, {
        txt: TEXT_SYS_CREATEMATCH,
        cb: "on_ctl_multiplayer_show_create_match",
        classes: ""
    }, {
        txt: TEXT_SYS_BACK,
        cb: "g_oCTLMultiplayer.closeCurrentDialog",
        classes: ""
    }]);
    this.refreshRoomList(a)
};
CCTLMultiplayerGui.prototype.showTypeRoomPassword = function(a) {
    var d = '<div class="' + this._cssClassDomain + 'form-group">';
    d += "<label>" + TEXT_SYS_TYPEROOMPASS + "</label>";
    this._idCurDialog = this.showDialog(TEXT_SYS_TYPEROOMPASS, d + ('<input type="password" name="password" data-room-name="' + a + '"></div>'), [{
        txt: TEXT_SYS_OK,
        cb: "on_ctl_multiplayer_send_password",
        classes: ""
    }, {
        txt: TEXT_SYS_BACK,
        cb: "on_ctl_multiplayer_close_type_room_password",
        classes: ""
    }])
};
CCTLMultiplayerGui.prototype.showCreateRoom = function() {
    var a = '<div class="' + this._cssClassDomain + 'form-group">';
    a += "<label>" + TEXT_SYS_NAMEROOM + "</label>";
    a += '<input type="text" name="roomname" value="' + sprintf(TEXT_SYS_DEFAULTROOMNAME, this._szNickName) + '">';
    a = a + '</div><div class="' + (this._cssClassDomain + 'form-group">');
    a += "<label>" + TEXT_SYS_PASSWORD + "</label>";
    a = a + '<input type="password" name="password"><p>' + (TEXT_SYS_INFOPASS + "</p>");
    a = a + '</div><div class="' + (this._cssClassDomain + "form-group" + (2 ===
        this._iMaxPlayersInRoom ? " " + this._cssClassDomain + "display-none" : "") + '">');
    a += "<label>" + TEXT_SYS_MAXPLAYERS + "</label>";
    a += '<ul class="' + this._cssClassDomain + 'inline-list">';
    if (2 < this._iMaxPlayersInRoom)
        for (var d = 2; d < this._iMaxPlayersInRoom + 1; d++) a = this._iStartNumPlayers === d ? a + ('<li><input type="radio" name="maxplayers" value="' + d + '" checked="checked"><span>' + d + "</span></li>") : a + ('<li><input type="radio" name="maxplayers" value="' + d + '"><span>' + d + "</span></li>");
    a += "<p>" + TEXT_SYS_CHOOSEMAXNUMPLAYERS +
        "</p>";
    this._idCurDialog = this.showDialog("Create room", a + "</div>", [{
        txt: TEXT_SYS_CREATE,
        cb: "on_ctl_multiplayer_create_room",
        classes: ""
    }, {
        txt: TEXT_SYS_BACK,
        cb: "on_ctl_multiplayer_close_create_room",
        classes: ""
    }])
};
CCTLMultiplayerGui.prototype.showChooseNickName = function() {
    this._idCurDialog = this.showDialog(TEXT_SYS_CHOOSENICK, '<input type="text" name="nickname" maxlength="20" value="' + this._szNickName + '">', [{
        txt: TEXT_SYS_OK,
        cb: "on_ctl_multiplayer_send_nickname",
        classes: ""
    }, {
        txt: TEXT_SYS_CLOSE,
        cb: "g_oCTLMultiplayer.closeCurrentDialog",
        classes: ""
    }])
};
CCTLMultiplayerGui.prototype.showGeneralDialog = function(a, d) {
    this._idCurDialog = this.showDialog(a, "", [{
        txt: TEXT_SYS_BACK,
        cb: d,
        classes: ""
    }])
};
CCTLMultiplayerGui.prototype.closeLoadingDialog = function() {
    this.closeDlg(this._idLoadingDialog)
};
CCTLMultiplayerGui.prototype.closeCurrentDialog = function() {
    this.closeDlg(this._idCurDialog)
};
CCTLMultiplayerGui.prototype.makeCode = function() {
    for (var a = "", d = 0; 32 > d; d++) a += "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(62 * Math.random()));
    return a
};
CCTLMultiplayerGui.prototype.showDialog = function(a, d, b, e) {
    var c = "";
    e || (e = this.makeCode());
    c += "<div id='" + e + "' class='" + this._cssClassDomain + "dlg-wrapper'>";
    c += "<div class='" + this._cssClassDomain + "dlg-block'></div>";
    c += "<div class='" + this._cssClassDomain + "dlg-content'>";
    c += "<div class='" + this._cssClassDomain + "dlg-header'>";
    c = c + ("<h1>" + a + "</h1></div><div class='") + (this._cssClassDomain + "dlg-content-body'>");
    c += d;
    c += "</div>";
    if (b && 0 < b.length) {
        c += "<div class='" + this._cssClassDomain + "dlg-footer'>";
        for (a =
            0; a < b.length; a++) c += "<button type='button' onclick='" + b[a].cb + '("' + e + "\");' class='" + this._cssClassDomain + "mini " + b[a].classes + "'>" + b[a].txt + "</button>";
        c += this.buildExtraFooter();
        c += "</div>"
    }
    c += "</div>";
    c += "</div>";
    jQuery("body").append(c);
    return e
};
CCTLMultiplayerGui.prototype.buildExtraFooter = function() {
    return '<div class="' + this._cssClassDomain + 'copyright"></div>'
};
CCTLMultiplayerGui.prototype.showLoading = function(a, d) {
    var b = "";
    this._idLoadingDialog = this.makeCode();
    a || (a = TEXT_SYS_LOADING);
    b += "<div id='" + this._idLoadingDialog + "' class='" + this._cssClassDomain + "dlg-wrapper " + this._cssClassDomain + "fixed'>";
    b += "<div class='" + this._cssClassDomain + "dlg-block'></div>";
    b += "<div class='" + this._cssClassDomain + "dlg-content'>";
    b += "<div class='" + this._cssClassDomain + "dlg-header'>";
    b = b + ("<h1>" + a + "</h1></div><div class='") + (this._cssClassDomain + "dlg-content-body " + this._cssClassDomain +
        "align-center'>");
    b += '<i class="' + this._cssClassDomain + 'icons-spin5 animate-spin"></i>';
    b += "</div>";
    d && (b += "<div class='" + this._cssClassDomain + "dlg-footer " + this._cssClassDomain + "center'>", b += "<button type='button' onclick='" + d + '("' + this._idLoadingDialog + "\");' class='" + this._cssClassDomain + "mini '>" + TEXT_SYS_BACK + "</button>", b += this.buildExtraFooter(), b += "</div>");
    b += "</div>";
    b += "</div>";
    jQuery("body").append(b)
};
CCTLMultiplayerGui.prototype.updateRoomUserList = function(a, d) {
    var b = jQuery("." + this._cssClassDomain + "user-list");
    if (0 < b.length) {
        b.html("");
        for (var e = 0; e < a.length; e++) b.append("<li>" + a[e] + "</li>");
        b = TEXT_WAITING_ROOM_MESSAGE.replace("%d", d);
        jQuery("." + this._cssClassDomain + "room-info").text(b);
        0 < jQuery("." + this._cssClassDomain + "room-play-now").length && (1 === a.length ? jQuery("." + this._cssClassDomain + "room-play-now").addClass(this._cssClassDomain + "display-none") : jQuery("." + this._cssClassDomain + "room-play-now").removeClass(this._cssClassDomain +
            "display-none"))
    }
};
CCTLMultiplayerGui.prototype.showWaitingPlayersInRoom = function(a, d, b) {
    var e = "";
    this._idLoadingDialog = this.makeCode();
    a || (a = TEXT_SYS_LOADING);
    e += "<div id='" + this._idLoadingDialog + "' class='" + this._cssClassDomain + "dlg-wrapper " + this._cssClassDomain + "fixed'>";
    e += "<div class='" + this._cssClassDomain + "dlg-block'></div>";
    e += "<div class='" + this._cssClassDomain + "dlg-content'>";
    e += "<div class='" + this._cssClassDomain + "dlg-header'>";
    e = e + ("<h1>" + a + "</h1></div><div class='") + (this._cssClassDomain + "dlg-content-body " +
        this._cssClassDomain + "align-center'>");
    e += "<ul class='" + this._cssClassDomain + "list " + this._cssClassDomain + "user-list'>";
    for (a = 0; a < d.length; a++) e += "<li>" + d[a] + "</li>";
    e += "</ul>";
    e += "<p class='" + this._cssClassDomain + "room-info'></p>";
    e += '<i class="' + this._cssClassDomain + 'icons-spin5 animate-spin"></i>';
    e += "</div>";
    if (b) {
        e += "<div class='" + this._cssClassDomain + "dlg-footer " + this._cssClassDomain + "center'>";
        for (a = 0; a < b.length; a++) d = b[a], e += "<button type='button' onclick='" + d.func + '("' + this._idLoadingDialog +
            "\");' class='" + this._cssClassDomain + "mini" + (d.classes ? " " + d.classes : "") + " '>" + d.label + "</button>";
        e += this.buildExtraFooter();
        e += "</div>"
    }
    e += "</div>";
    e += "</div>";
    jQuery("body").append(e)
};
CCTLMultiplayerGui.prototype.closeDlg = function(a) {
    jQuery("#" + a).remove()
};
CCTLMultiplayerGui.prototype.closeAllDialog = function() {
    g_oCTLMultiplayer.closeLoadingDialog();
    g_oCTLMultiplayer.closeCurrentDialog()
};
CCTLMultiplayerGui.prototype.setNickName = function(a) {
    this._szNickName = null === a || void 0 === a ? "" : a;
    localStorage.setItem("nickname", this._szNickName)
};
CCTLMultiplayerGui.prototype.getNickname = function() {
    return this._szNickName
};
CCTLMultiplayerGui.prototype.setMaxPlayersInRoom = function(a) {
    2 > a || 4 < a || (this._iMaxPlayersInRoom = a)
};
var g_oCTLMultiplayer = new CCTLMultiplayerGui;
g_oCTLMultiplayer.setMaxPlayersInRoom(4);
var ON_CONNECTION_ERROR = 0,
    ON_DISCONNECTION = 1,
    ON_DISCONNECTION_FROM_MATCH = 2,
    ON_LOGIN_SUCCESS = 3,
    ON_MATCHMAKING_CONNECTION_SUCCESS = 4,
    ON_GAMEROOM_CONNECTION_SUCCESS = 5,
    ON_USEROWNERROOM_CREATE_SUCCESS = 6,
    ON_USEROWNERROOM_JOIN_SUCCESS = 7,
    ON_ROOM_INFO_RETURNED = 8,
    ON_BACK_FROM_A_ROOM = 9,
    ERROR_CODE_UNKNOWNROOM = "UnknownRoom",
    ON_STATUS_ONLINE = "online",
    ON_STATUS_OFFLINE = "offline",
    ROOM_TYPE_MATCHMAKING = "MatchmakingRoom",
    ROOM_TYPE_USEROWNER = "UserOwnerRoom",
    ROOM_TYPE_GAME = "GameRoom",
    WAITING_PLAYERS_TIMEOUT = 1E4;

function CNetworkManager() {
    var a, d, b, e, c, f, g, h, l, k, m, p, n, r, z, w, v, B, u, x;
    this._init = function() {
        a = navigator.onLine;
        d = [];
        b = [];
        e = [];
        c = [];
        p = 0;
        window.addEventListener("online", this._onConnectionChangeStatusOnline);
        window.addEventListener("offline", this._onConnectionChangeStatusOffline);
        h = new CNetworkMessageForwarder;
        x = this
    };
    this.unload = function() {
        s_oNetworkManager = null
    };
    this.disconnectFromSystem = function() {
        g_oCTLMultiplayer.closeAllDialog();
        x.disconnectFromCurRoom()
    };
    this.connectToSystem = function() {
        a ? g_oCTLMultiplayer.showChooseNickName() :
            x.showErrorMessage(TEXT_NO_CONNECTION)
    };
    this.login = function(q) {
        x.isAllowedWord(q) ? (r = q, q = x._setValidNick(q), g_oCTLMultiplayer.closeAllDialog(), g_oCTLMultiplayer.showLoading(TEXT_SYS_LOADING), PlayerIO.useSecureApiRequests = !MULTIPLAYER_TEST_LOCAL, PlayerIO.authenticate(GAME_PLAYERIO_ID, "public", {
                userId: q
            }, {}, function(t) {
                g = t;
                g.multiplayer.useSecureConnections = !MULTIPLAYER_TEST_LOCAL;
                MULTIPLAYER_TEST_LOCAL && (g.multiplayer.developmentServer = "localhost:8184");
                d[ON_LOGIN_SUCCESS] && d[ON_LOGIN_SUCCESS].call(b[ON_LOGIN_SUCCESS])
            },
            x.callbackError)) : (g_oCTLMultiplayer.closeAllDialog(), g_oCTLMultiplayer.showGeneralDialog(TEXT_INVALID_NAME, "g_oCTLMultiplayer.closeAllDialog"))
    };
    this.isAllowedWord = function(q) {
        var t = !0;
        q = q.toLocaleLowerCase();
        for (var y = 0; y < FORBIDDEN_LIST.length; y++)
            if (q.includes(FORBIDDEN_LIST[y])) {
                t = !1;
                break
            }
        return t
    };
    this._setValidNick = function(q) {
        var t = x._getRandomCodeNumber();
        "" === q ? r = q = "guest-" + t : q = q + "-" + t;
        return q
    };
    this._getRandomCodeNumber = function() {
        return Math.floor(1E3 * Math.random())
    };
    this.generateRandomName =
        function() {
            var q = "xmariox alex max mahuro biajus rob idah fabrix seth ikillyou commander admiral general seasalt emperorofthesea Aspect Kraken Dragon Shiver Dracula Doom Scar Roadkill Cobra Psycho Ranger Ripley Clink Bruise Bowser Creep Cannon Daemon Steel Tempest Hurricane Titanium Tito Lightning IronHeart Sabotage Rex Hydra Terminator Agrippa Gash Blade Katana Gladius Angon Claymore Pike Hammer Club Heart Gauntlet Montante Longbow bow Dagger".split(" "),
                t = Math.floor(Math.random() * q.length);
            q = q[t];
            if (.5 < Math.random()) {
                var y = Math.floor(100 * Math.random());
                if (.5 < Math.random()) {
                    var D = ["-", "_"];
                    t = Math.floor(Math.random() * D.length);
                    q += D[t]
                }
                q += y
            }
            return u = q
        };
    this.getBotName = function() {
        return u
    };
    this._onConnectionChangeStatusOnline = function(q) {
        a = !0;
        d[ON_STATUS_ONLINE] && d[ON_STATUS_ONLINE].call(b[ON_STATUS_ONLINE]);
        0 < jQuery(".ctl-multiplayer-dlg-content").length && x._onReconnection()
    };
    this._onConnectionChangeStatusOffline = function() {
        a = !1;
        d[ON_STATUS_OFFLINE] && d[ON_STATUS_OFFLINE].call(b[ON_STATUS_OFFLINE]);
        0 < jQuery(".ctl-multiplayer-dlg-content").length && (x.showErrorMessage(TEXT_NO_CONNECTION), x.disconnect())
    };
    this._onReconnection = function() {
        null === r || void 0 === r ? (g_oCTLMultiplayer.closeAllDialog(), x.connectToSystem()) : (g_oCTLMultiplayer.closeAllDialog(), x.gotoLobby())
    };
    this.showErrorMessage = function(q) {
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showGeneralDialog(q, "g_oCTLMultiplayer.closeAllDialog")
    };
    this.addEventListener = function(q, t, y) {
        d[q] = t;
        b[q] = y
    };
    this.callbackError = function(q) {
        console.log("Error: " +
            q.code + " - " + q.message);
        d[ON_CONNECTION_ERROR] && d[ON_CONNECTION_ERROR].call(b[ON_CONNECTION_ERROR], q);
        switch (q.code) {
            case ERROR_CODE_UNKNOWNROOM:
                g_oCTLMultiplayer.closeAllDialog();
                g_oCTLMultiplayer.showGeneralDialog(TEXT_ROOM_DOESNT_EXIST, "s_oNetworkManager.gotoLobby");
                break;
            default:
                x.showErrorMessage(q)
        }
    };
    this.callbackDisconnect = function(q) {
        console.log("Disconnected From Menu");
        d[ON_DISCONNECTION] && d[ON_DISCONNECTION].call(b[ON_DISCONNECTION], q)
    };
    this.callbackDisconnectFromMatch = function(q) {
        console.log("Disconnected From Match");
        d[ON_DISCONNECTION_FROM_MATCH] && d[ON_DISCONNECTION_FROM_MATCH].call(b[ON_DISCONNECTION_FROM_MATCH], q)
    };
    this.sendMsg = function(q, t) {
        f && f.send(q, t)
    };
    this.disconnect = function() {
        f && (f.disconnect(), f = null)
    };
    this.isUserA = function() {
        return 0 === parseInt(l) ? !0 : !1
    };
    this.getPlayerOrderID = function() {
        return l
    };
    this.getPlayerNickname = function() {
        return r
    };
    this.getNicknameByID = function(q) {
        return z[q]
    };
    this.getNicknameList = function() {
        return z
    };
    this.getAvatarByID = function(q) {
        return w[q]
    };
    this.getAvatarList = function() {
        return w
    };
    this.createRoom = function(q, t, y) {
        MULTIPLAYER_TEST_LOCAL && (g.multiplayer.developmentServer = "localhost:8184");
        g.multiplayer.createJoinRoom(q, ROOM_TYPE_USEROWNER, !0, {
            id: q,
            pass: t,
            curusers: 1,
            maxusers: y
        }, {
            nickname: r,
            avatar: ""
        }, function(D) {
            f = D;
            D.addMessageCallback("*", h.messageHandler);
            D.addDisconnectCallback(x.callbackDisconnect);
            d[ON_USEROWNERROOM_CREATE_SUCCESS] && d[ON_USEROWNERROOM_CREATE_SUCCESS].call(b[ON_USEROWNERROOM_CREATE_SUCCESS]);
            x._onRoomCreated()
        }, x.callbackError)
    };
    this.joinRoom = function(q) {
        v =
            q;
        MULTIPLAYER_TEST_LOCAL && (g.multiplayer.developmentServer = "localhost:8184");
        g.multiplayer.joinRoom(q, {
            nickname: r,
            avatar: ""
        }, function(t) {
            f = t;
            t.addMessageCallback("*", h.messageHandler);
            t.addDisconnectCallback(x.callbackDisconnect);
            d[ON_USEROWNERROOM_JOIN_SUCCESS] && d[ON_USEROWNERROOM_JOIN_SUCCESS].call(b[ON_USEROWNERROOM_JOIN_SUCCESS]);
            x._onRoomJoined()
        }, x.callbackError)
    };
    this.gotoGameRoom = function(q) {
        MULTIPLAYER_TEST_LOCAL && (g.multiplayer.developmentServer = "localhost:8184");
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showLoading(TEXT_MATCH_FOUND.toUpperCase());
        var t = q.getString(0);
        l = q.getInt(1);
        q = q.getString(2);
        var y = JSON.parse(q);
        y = Object.values(y);
        z = [];
        w = [];
        for (var D = 0; D < y.length; D++) z[D] = y[D].nickname, w[D] = y[D].avatar;
        m = y.length;
        g.multiplayer.createJoinRoom(t, ROOM_TYPE_GAME, !0, {
            pass: "",
            maxusers: m,
            playersinfo: q
        }, {
            ingameid: l
        }, function(C) {
            x.disconnectFromCurRoom();
            f = C;
            C.addMessageCallback("*", h.messageHandler);
            C.addDisconnectCallback(x.callbackDisconnectFromMatch);
            d[ON_GAMEROOM_CONNECTION_SUCCESS] &&
                d[ON_GAMEROOM_CONNECTION_SUCCESS].call(b[ON_GAMEROOM_CONNECTION_SUCCESS], m);
            x._onGameRoomEntered()
        }, x.callbackError)
    };
    this.gotoGameRoomWithBot = function() {
        MULTIPLAYER_TEST_LOCAL && (g.multiplayer.developmentServer = "localhost:8184");
        var q = randomFloatBetween(1E6, 2E6, 0) + "";
        l = 0;
        z = [];
        z[0] = r;
        z[1] = u;
        w = ["", ""];
        g.multiplayer.createJoinRoom(q, ROOM_TYPE_GAME, !0, {
            pass: "",
            maxusers: 2,
            bot: !0
        }, {
            ingameid: l
        }, function(t) {
            x.disconnectFromCurRoom();
            f = t;
            t.addMessageCallback("*", h.messageHandler);
            t.addDisconnectCallback(x.callbackDisconnectFromMatch);
            g_oCTLMultiplayer.closeAllDialog()
        }, x.callbackError)
    };
    this.gotoMatchMakingRoom = function() {
        MULTIPLAYER_TEST_LOCAL && (g.multiplayer.developmentServer = "localhost:8184");
        g.multiplayer.createJoinRoom("matchmakingroom1", ROOM_TYPE_MATCHMAKING, !0, {}, {
            nickname: r,
            avatar: ""
        }, function(q) {
            f = q;
            q.addMessageCallback("*", h.messageHandler);
            q.addDisconnectCallback(x.callbackDisconnect);
            d[ON_MATCHMAKING_CONNECTION_SUCCESS] && d[ON_MATCHMAKING_CONNECTION_SUCCESS].call(b[ON_MATCHMAKING_CONNECTION_SUCCESS]);
            g_oCTLMultiplayer.closeAllDialog();
            g_oCTLMultiplayer.showLoading(TEXT_FIND_OPPONENT, "s_oNetworkManager._onDisconnectFromARoom")
        }, x.callbackError)
    };
    this._onGameRoomEntered = function() {
        n = setTimeout(function() {
            g_oCTLMultiplayer.closeAllDialog();
            g_oCTLMultiplayer.showGeneralDialog(TEXT_OPPONENT_LEFT, "s_oNetworkManager.gotoLobby");
            x.disconnect()
        }, WAITING_PLAYERS_TIMEOUT)
    };
    this.onGameStarted = function() {
        g_oCTLMultiplayer.closeAllDialog();
        clearTimeout(n)
    };
    this.tryCreateUniqueRoom = function(q, t, y) {
        x.isAllowedWord(q) ? (v = q, B = t, k = y, g_oCTLMultiplayer.showLoading(TEXT_NETWORK_CONNECTING),
            g.multiplayer.listRooms(ROOM_TYPE_USEROWNER, {
                id: q
            }, 0, 0, x._onUniqueListRoomSearch, x.callbackError)) : (g_oCTLMultiplayer.closeAllDialog(), g_oCTLMultiplayer.showGeneralDialog(TEXT_INVALID_NAME, "g_oCTLMultiplayer.closeAllDialog"))
    };
    this._onUniqueListRoomSearch = function(q) {
        0 < q.length && (v += "-" + x._getRandomCodeNumber());
        x.createRoom(v, B, k)
    };
    this._onPlayNow = function() {
        x.sendMsg(MSG_PLAYNOW, "")
    };
    this._addBotInRoom = function() {
        COMBINED_PLAYERS_MODE && (x.sendMsg(MSG_ADDBOT, x.generateRandomName() + "-bot"), jQuery(".ctl-multiplayer-room-add-bot").addClass("ctl-multiplayer-display-none"),
            jQuery(".ctl-multiplayer-room-remove-bot").addClass("ctl-multiplayer-display-none"))
    };
    this._removeBotInRoom = function() {
        COMBINED_PLAYERS_MODE && (x.sendMsg(MSG_REMOVEBOT, ""), jQuery(".ctl-multiplayer-room-add-bot").addClass("ctl-multiplayer-display-none"), jQuery(".ctl-multiplayer-room-remove-bot").addClass("ctl-multiplayer-display-none"))
    };
    this.onBotAdded = function(q) {
        COMBINED_PLAYERS_MODE && (jQuery(".ctl-multiplayer-room-add-bot").removeClass("ctl-multiplayer-display-none"), jQuery(".ctl-multiplayer-room-remove-bot").removeClass("ctl-multiplayer-display-none"))
    };
    this.onBotRemoved = function(q) {
        COMBINED_PLAYERS_MODE && (0 < q ? (jQuery(".ctl-multiplayer-room-add-bot").removeClass("ctl-multiplayer-display-none"), jQuery(".ctl-multiplayer-room-remove-bot").removeClass("ctl-multiplayer-display-none")) : (jQuery(".ctl-multiplayer-room-add-bot").removeClass("ctl-multiplayer-display-none"), jQuery(".ctl-multiplayer-room-remove-bot").addClass("ctl-multiplayer-display-none")))
    };
    this.disconnectFromCurRoom = function() {
        f && (f.removeDisconnectCallback(x.callbackDisconnect), f.disconnect())
    };
    this._onDisconnectFromARoom = function() {
        d[ON_BACK_FROM_A_ROOM] && d[ON_BACK_FROM_A_ROOM].call(b[ON_BACK_FROM_A_ROOM]);
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showLoading(TEXT_CONNECT_TO_LOBBY);
        x.disconnectFromCurRoom();
        setTimeout(function() {
            x.gotoLobby()
        }, 500)
    };
    this.inviteLink = function() {
        btoa(v);
        btoa(B)
    };
    this._onRoomCreated = function() {
        var q = {
                func: "s_oNetworkManager._addBotInRoom",
                label: TEXT_SYS_ADD_BOT,
                classes: "ctl-multiplayer-room-add-bot ctl-multiplayer-display-block"
            },
            t = {
                func: "s_oNetworkManager._removeBotInRoom",
                label: TEXT_SYS_REMOVE_BOT,
                classes: "ctl-multiplayer-room-remove-bot ctl-multiplayer-display-none"
            },
            y = [{
                func: "s_oNetworkManager._onPlayNow",
                label: TEXT_PLAY_NOW,
                classes: "ctl-multiplayer-room-play-now ctl-multiplayer-display-none"
            }, {
                func: "s_oNetworkManager._onDisconnectFromARoom",
                label: TEXT_SYS_BACK
            }];
        COMBINED_PLAYERS_MODE && y.push(q, t);
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showWaitingPlayersInRoom(TEXT_WAITING_FOR_PLAYERS_IN_ROOM + v, [r], y)
    };
    this._onRoomJoined = function() {
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showWaitingPlayersInRoom(TEXT_WAITING_FOR_PLAYERS_IN_ROOM + v, [], [{
            func: "s_oNetworkManager._onDisconnectFromARoom",
            label: TEXT_SYS_BACK
        }])
    };
    this.gotoLobby = function() {
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showLoading(TEXT_CONNECT_TO_LOBBY);
        x.refreshRooms()
    };
    this.refreshRooms = function() {
        g.multiplayer.listRooms(ROOM_TYPE_USEROWNER, null, 0, 0, x._onFillWithOwnerRoom, x.callbackError);
        g.multiplayer.listRooms(ROOM_TYPE_GAME, null, 0, 0, x._onFillWithGameRoom, x.callbackError)
    };
    this._onFillWithOwnerRoom =
        function(q) {
            p++;
            x._extractOwnerRoomInfo(q);
            2 <= p && x._onFinalUpdateRoomList()
        };
    this._onFillWithGameRoom = function(q) {
        p++;
        x._extractGameRoomInfo(q);
        2 <= p && x._onFinalUpdateRoomList()
    };
    this._onFinalUpdateRoomList = function() {
        var q = x._getCombinedRoomsLists();
        0 < jQuery(".ctl-multiplayer-room-list").length ? g_oCTLMultiplayer.refreshRoomList(q) : this._showLobby(q);
        q = "300px";
        s_bMobile && (q = "200px");
        $(".ctl-multiplayer-room-list").css("max-height", q)
    };
    this._showLobby = function(q) {
        p = 0;
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showRoomList(q)
    };
    this._extractOwnerRoomInfo = function(q) {
        e = [];
        for (var t = 0; t < q.length; t++) e[t] = {
            name: q[t].id,
            "private": 0 === q[t].roomData.pass.length ? !1 : !0,
            accessible: !0,
            curusers: q[t].roomData.curusers,
            maxusers: q[t].roomData.maxusers
        };
        return e
    };
    this._extractGameRoomInfo = function(q) {
        c = [];
        for (var t = 0; t < q.length; t++) c[t] = {
            name: "game-" + q[t].id,
            "private": 0 === q[t].roomData.pass.length ? !1 : !0,
            accessible: !1,
            curusers: q[t].roomData.curusers,
            maxusers: q[t].roomData.maxusers
        };
        return c
    };
    this._getCombinedRoomsLists =
        function() {
            for (var q = [], t = 0; t < e.length; t++) q.push(e[t]);
            for (t = 0; t < c.length; t++) q.push(c[t]);
            return q
        };
    this.joinQuickMatch = function() {
        g_oCTLMultiplayer.showLoading(TEXT_NETWORK_CONNECTING);
        x.gotoMatchMakingRoom()
    };
    this.tryJoinFromInvitation = function(q, t) {
        v = atob(q);
        B = atob(t);
        g.multiplayer.listRooms(ROOM_TYPE_USEROWNER, {
            id: q,
            pass: t
        }, 0, 0, x._checkRoomAvailableFromInvitation, x.callbackError)
    };
    this._checkRoomAvailableFromInvitation = function(q) {
        0 < q.length ? x.joinRoom(q[0].roomData.id, q[0].roomData.pass) : (g_oCTLMultiplayer.closeAllDialog(),
            g_oCTLMultiplayer.showGeneralDialog(TEXT_ROOM_IS_EXPIRED, "s_oNetworkManager.gotoLobby"))
    };
    this.tryJoinRoomWithPass = function(q, t) {
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showLoading(TEXT_NETWORK_CONNECTING);
        v = q;
        B = t;
        g.multiplayer.listRooms(ROOM_TYPE_USEROWNER, {
            id: q,
            pass: t
        }, 0, 0, x._checkUserPermissionToJoin, x.callbackError)
    };
    this._checkUserPermissionToJoin = function(q) {
        0 < q.length ? x.joinRoom(q[0].roomData.id, q[0].roomData.pass) : (g_oCTLMultiplayer.closeAllDialog(), g_oCTLMultiplayer.showGeneralDialog(TEXT_WRONG_PASSWORD,
            "s_oNetworkManager._onPasswordFailed"))
    };
    this._onPasswordFailed = function() {
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showTypeRoomPassword(v)
    };
    this.filterRoomsShown = function(q) {
        for (var t = x._getCombinedRoomsLists(), y = [], D = 0; D < t.length; D++) {
            var C = t[D].name;
            void 0 !== C && C.includes(q) && y.push(t[D])
        }
        0 < q.length ? g_oCTLMultiplayer.refreshRoomList(y) : g_oCTLMultiplayer.refreshRoomList(t)
    };
    this._init()
}
var MSG_ROOM_UPDATE = "room_update",
    MSG_ROOM_IS_FULL = "room_is_full",
    MSG_ROOM_EXPIRED = "room_expired",
    MSG_GAME_FOUND = "game_found",
    MSG_PLAYER_LEFT_GAME = "player_left_game",
    MSG_REMATCH_PANEL = "rematch_panel",
    MSG_REMATCH_ANSWER_RESULTS = "rematch_answer_results",
    MSG_NEXTMATCH_ANSWER_RESULTS = "next_match_answer_results",
    MSG_OPPONENT_MOVES = "opponent_moves",
    MSG_PIECES_RECEIVED = "pieces_received",
    MSG_START_THE_GAME = "start_the_game",
    MSG_BOT_ADDED = "bot_added",
    MSG_BOT_REMOVED = "bot_removed",
    MSG_END_MATCH = "end_match",
    MSG_END_GAME = "end_game",
    MSG_ACCEPT_REMATCH = "accept_rematch",
    MSG_ACCEPT_NEXTMATCH = "accept_next_match",
    MSG_DISCONNECTION = "disconnection",
    MSG_MOVE = "move",
    MSG_REQUEST_PIECES = "request_pieces",
    MSG_PLAYNOW = "play_now",
    MSG_ADDBOT = "add_bot",
    MSG_REMOVEBOT = "remove_bot";

function CNetworkMessageForwarder() {
    this._init = function() {};
    this.messageHandler = function(d) {
        switch (d.type) {
            case MSG_ROOM_UPDATE:
                a._onUpdateRoom(d);
                break;
            case MSG_ROOM_IS_FULL:
                a._onFullRoom(d);
                break;
            case MSG_ROOM_EXPIRED:
                a._onExpiredRoom(d);
                break;
            case MSG_GAME_FOUND:
                a._onGameFound(d);
                break;
            case MSG_PLAYER_LEFT_GAME:
                a._onOpponentLeftTheGame(d);
                break;
            case MSG_REMATCH_PANEL:
                a._onRematchPanel(d);
                break;
            case MSG_REMATCH_ANSWER_RESULTS:
                a._onRematchResults(d);
                break;
            case MSG_NEXTMATCH_ANSWER_RESULTS:
                a._onNextMatchResults(d);
                break;
            case MSG_OPPONENT_MOVES:
                a._onEnemyMoves(d);
                break;
            case MSG_PIECES_RECEIVED:
                a._onPiecesReceived(d);
                break;
            case MSG_START_THE_GAME:
                a._onGameStart(d);
                break;
            case MSG_BOT_ADDED:
                a._onBotAdded(d);
                break;
            case MSG_BOT_REMOVED:
                a._onBotRemoved(d)
        }
    };
    this._onUpdateRoom = function(d) {
        d = d.getString(0);
        var b = JSON.parse(d);
        d = b.nicknamelist;
        b = parseInt(b.maxnumplayers);
        g_oCTLMultiplayer.updateRoomUserList(d, b)
    };
    this._onFullRoom = function() {
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showGeneralDialog(TEXT_ROOM_IS_FULL,
            "s_oNetworkManager.gotoLobby")
    };
    this._onExpiredRoom = function() {
        s_oNetworkManager.disconnectFromCurRoom();
        g_oCTLMultiplayer.closeAllDialog();
        g_oCTLMultiplayer.showGeneralDialog(TEXT_ROOM_IS_EXPIRED, "s_oNetworkManager.gotoLobby")
    };
    this._onGameFound = function(d) {
        s_oNetworkManager.gotoGameRoom(d)
    };
    this._onGameStart = function(d) {
        d = d.getString(0);
        var b = JSON.parse(d);
        b = parseInt(b.maxusers);
        console.log(d);
        if (s_oMenu) s_oMenu.onRemoteGameStart(b);
        s_oNetworkManager.onGameStarted()
    };
    this._onBotAdded = function(d) {
        d =
            d.getInt(0);
        d = parseInt(JSON.parse(d));
        s_oNetworkManager.onBotAdded(d)
    };
    this._onBotRemoved = function(d) {
        d = d.getInt(0);
        d = parseInt(JSON.parse(d));
        s_oNetworkManager.onBotRemoved(d)
    };
    this._onOpponentLeftTheGame = function(d) {
        d = parseInt(d.getInt(0));
        console.log("_onOpponentLeftTheGame:" + d);
        s_oGame.opponentLeftTheGame(d)
    };
    this._onRematchPanel = function() {
        s_oGame.showRematchQuestion()
    };
    this._onNextMatchResults = function(d) {
        if (d.getBoolean(0)) s_oGame.onOpponentAcceptNextMatch();
        else s_oGame.onOpponentRefuseNextMatch()
    };
    this._onRematchResults = function(d) {
        if (d.getBoolean(0)) s_oGame.onOpponentAcceptRematch();
        else s_oGame.onOpponentRefuseRematch()
    };
    this._onPiecesReceived = function(d) {
        d = d.getString(0);
        d = JSON.parse(d);
        s_oGame._onPiecesReceived(d)
    };
    this._onEnemyMoves = function(d) {
        d = d.getString(0);
        d = JSON.parse(d);
        s_oGame.onActionReceived(d)
    };
    var a = this;
    this._init()
}
var FORBIDDEN_LIST = "2 girls 1 cup;2g1c;4r5e;5h1t;5hit;a_s_s;a55;a55hole;acrotomophilia;aeolus;ahole;alabama hot pocket;alaskan pipeline;anal;analprobe;anilingus;anus;apeshit;ar5e;areola;areole;arian;arrse;arse;arsehole;aryan;ass;ass hole;assbag;assbandit;assbang;assbanged;assbanger;assbangs;assbite;assclown;asscock;asscracker;asses;assface;assfuck;assfucker;ass-fucker;assfukka;assgoblin;assh0le;asshat;ass-hat;asshead;assho1e;asshole;assholes;asshopper;ass-jabber;assjacker;asslick;asslicker;assmaster;assmonkey;assmunch;assmuncher;assnigger;asspirate;ass-pirate;assshit;assshole;asssucker;asswad;asswhole;asswipe;asswipes;auto erotic;autoerotic;axwound;azazel;azz;b!tch;b00bs;b17ch;b1tch;babe;babeland;babes;baby batter;baby juice;ball gag;ball gravy;ball kicking;ball licking;ball sack;ball sucking;ballbag;balls;ballsack;bampot;bang;bangbros;banger;bareback;barely legal;barenaked;barf;bastard;bastardo;bastards;bastinado;bawdy;bbw;bdsm;beaner;beaners;beardedclam;beastial;beastiality;beatch;beater;beaver;beaver cleaver;beaver lips;beer;beeyotch;bellend;beotch;bestial;bestiality;bi+ch;biatch;big black;big breasts;big knockers;big tits;bigtits;bimbo;bimbos;birdlock;bitch;bitchass;bitched;bitcher;bitchers;bitches;bitchin;bitching;bitchtits;bitchy;black cock;blonde action;blonde on blonde action;bloody;blow;blow job;blow your load;blowjob;blowjobs;blue waffle;blumpkin;bod;bodily;boink;boiolas;bollock;bollocks;bollok;bollox;bondage;bone;boned;boner;boners;bong;boob;boobies;boobs;booby;booger;bookie;booobs;boooobs;booooobs;booooooobs;bootee;bootie;booty;booty call;booze;boozer;boozy;bosom;bosomy;bowel;bowels;bra;brassiere;breast;breasts;breeder;brotherfucker;brown showers;brunette action;buceta;bugger;bukkake;bull shit;bulldyke;bullet vibe;bullshit;bullshits;bullshitted;bullturds;bum;bumblefuck;bung;bung hole;bunghole;bunny fucker;busty;butt;butt fuck;butt plug;buttcheeks;buttfuck;buttfucka;buttfucker;butthole;buttmuch;butt-pirate;buttplug;c.0.c.k;c.o.c.k.;c.u.n.t;c0ck;c-0-c-k;c0cksucker;caca;cahone;camel toe;cameltoe;camgirl;camslut;camwhore;carpet muncher;carpetmuncher;cawk;cervix;chesticle;chinc;chincs;chink;choad;chocolate rosebuds;chode;chodes;cipa;circlejerk;cl1t;cleveland steamer;climax;clit;clitface;clitfuck;clitoris;clitorus;clits;clitty;clover clamps;clusterfuck;cnut;cocain;cocaine;cock;c-o-c-k;cock sucker;cockass;cockbite;cockblock;cockburger;cockeye;cockface;cockfucker;cockhead;cockholster;cockjockey;cockknocker;cockknoker;cocklump;cockmaster;cockmongler;cockmongruel;cockmonkey;cockmunch;cockmuncher;cocknose;cocknugget;cocks;cockshit;cocksmith;cocksmoke;cocksmoker;cocksniffer;cocksuck;cocksucked;cocksucker;cock-sucker;cocksucking;cocksucks;cocksuka;cocksukka;cockwaffle;coital;cok;cokmuncher;coksucka;commie;condom;coochie;coochy;coon;coons;cooter;coprolagnia;coprophilia;corksucker;cornhole;cox;crabs;crack;cracker;crackwhore;crap;crappy;creampie;crotte;cum;cumbubble;cumdumpster;cumguzzler;cumjockey;cummer;cummin;cumming;cums;cumshot;cumshots;cumslut;cumstain;cumtart;cunilingus;cunillingus;cunnie;cunnilingus;cunny;cunt;c-u-n-t;cuntass;cuntface;cunthole;cunthunter;cuntlick;cuntlicker;cuntlicking;cuntrag;cunts;cuntslut;cyalis;cyberfuc;cyberfuck;cyberfucked;cyberfucker;cyberfuckers;cyberfucking;d0ng;d0uch3;d0uche;d1ck;d1ld0;d1ldo;dago;dagos;dammit;damn;damned;damnit;darkie;date rape;daterape;dawgie-style;deep throat;deepthroat;deggo;dendrophilia;dick;dickbag;dickbeaters;dickdipper;dickface;dickflipper;dickfuck;dickfucker;dickhead;dickheads;dickhole;dickish;dick-ish;dickjuice;dickmilk\ufffd;dickmonger;dickripper;dicks;dicksipper;dickslap;dick-sneeze;dicksucker;dicksucking;dicktickler;dickwad;dickweasel;dickweed;dickwhipper;dickwod;dickzipper;diddle;dike;dildo;dildos;diligaf;dillweed;dimwit;dingle;dingleberries;dingleberry;dink;dinks;dipship;dipshit;dirsa;dirty pillows;dirty sanchez;dlck;dog style;dog-fucker;doggie style;doggiestyle;doggie-style;doggin;dogging;doggy style;doggystyle;doggy-style;dolcett;domination;dominatrix;dommes;dong;donkey punch;donkeyribber;doochbag;doofus;dookie;doosh;dopey;double dong;double penetration;doublelift;douch3;douche;douchebag;douchebags;douche-fag;douchewaffle;douchey;dp action;drunk;dry hump;duche;dumass;dumb ass;dumbass;dumbasses;dumbcunt;dumbfuck;dumbshit;dummy;dumshit;dvda;dyke;dykes;eat my ass;ecchi;ejaculate;ejaculated;ejaculates;ejaculating;ejaculatings;ejaculation;ejakulate;enlargement;erect;erection;erotic;erotism;escort;essohbee;eunuch;extacy;extasy;f u c k;f u c k e r;f.u.c.k;f_u_c_k;f4nny;fack;fag;fagbag;fagfucker;fagg;fagged;fagging;faggit;faggitt;faggot;faggotcock;faggs;fagot;fagots;fags;fagtard;faig;faigt;fanny;fannybandit;fannyflaps;fannyfucker;fanyy;fart;fartknocker;fat;fatass;fcuk;fcuker;fcuking;fecal;feck;fecker;felch;felcher;felching;fellate;fellatio;feltch;feltcher;female squirting;femdom;figging;fingerbang;fingerfuck;fingerfucked;fingerfucker;fingerfuckers;fingerfucking;fingerfucks;fingering;fisted;fistfuck;fistfucked;fistfucker;fistfuckers;fistfucking;fistfuckings;fistfucks;fisting;fisty;flamer;flange;floozy;foad;foah;fondle;foobar;fook;fooker;foot fetish;footjob;foreskin;freex;frigg;frigga;frotting;fubar;fuck;f-u-c-k;fuck buttons;fuck off;fucka;fuckass;fuckbag;fuckboy;fuckbrain;fuckbutt;fuckbutter;fucked;fucker;fuckers;fuckersucker;fuckface;fuckhead;fuckheads;fuckhole;fuckin;fucking;fuckings;fuckingshitmotherfucker;fuckme;fucknugget;fucknut;fucknutt;fuckoff;fucks;fuckstick;fucktard;fuck-tard;fucktards;fucktart;fucktwat;fuckup;fuckwad;fuckwhit;fuckwit;fuckwitt;fudge packer;fudgepacker;fuk;fuker;fukker;fukkin;fuks;fukwhit;fukwit;futanari;fux;fux0r;fvck;fxck;gae;gai;gang bang;gangbang;gangbanged;gangbangs;ganja;gay;gay sex;gayass;gaybob;gaydo;gayfuck;gayfuckist;gaylord;gays;gaysex;gaytard;gaywad;genitals;gey;gfy;ghay;ghey;giant cock;gigolo;girl on;girl on top;girls gone wild;glans;goatcx;goatse;god damn;godamn;godamnit;goddam;god-dam;goddammit;goddamn;goddamned;god-damned;goddamnit;gokkun;golden shower;goldenshower;gonad;gonads;goo girl;gooch;goodpoop;gook;gooks;goregasm;gringo;grope;group sex;gspot;g-spot;gtfo;guido;guro;h0m0;h0mo;hand job;handjob;hard core;hard on;hardcore;hardcoresex;he11;hebe;heeb;hell;hemp;hentai;heroin;herp;herpes;herpy;heshe;hitler;hiv;ho;hoar;hoare;hobag;hoe;hoer;hom0;homey;homo;homodumbshit;homoerotic;homoey;honkey;honky;hooch;hookah;hooker;hoor;hootch;hooter;hooters;hore;horniest;horny;hot carl;hot chick;hotsex;how to kill;how to murder;huge fat;hump;humped;humping;hussy;hymen;inbred;incest;injun;intercourse;j3rk0ff;jack Off;jackass;jackhole;jackoff;jack-off;jaggi;jagoff;jail bait;jailbait;jap;japs;jelly donut;jerk;jerk off;jerk0ff;jerkass;jerked;jerkoff;jerk-off;jigaboo;jiggaboo;jiggerboo;jism;jiz;jizm;jizz;jizzed;juggs;jungle bunny;junglebunny;junkie;junky;kawk;kike;kikes;kill;kinbaku;kinkster;kinky;kkk;klan;knob;knobbing;knobead;knobed;knobend;knobhead;knobjocky;knobjokey;kock;kondum;kondums;kooch;kooches;kootch;kraut;kum;kummer;kumming;kums;kunilingus;kunja;kunt;kyke;l3i+ch;l3itch;labia;lameass;lardass;leather restraint;leather straight jacket;lech;lemon party;leper;lesbian;lesbians;lesbo;lesbos;lez;lezbian;lezbians;lezbo;lezbos;lezzie;lezzies;lezzy;lmao;lmfao;loin;loins;lolita;lovemaking;lube;lust;lusting;lusty;m0f0;m0fo;m45terbate;ma5terb8;ma5terbate;make me come;male squirting;mams;masochist;massa;masterb8;masterbat;masterbat3;masterbate;master-bate;masterbating;masterbation;masterbations;masturbate;masturbating;masturbation;maxi;mcfagget;menage a trois;menses;menstruate;menstruation;meth;m-fucking;mick;milf;minge;missionary position;mof0;mofo;mo-fo;molest;moolie;moron;mothafuck;mothafucka;mothafuckas;mothafuckaz;mothafucked;mothafucker;mothafuckers;mothafuckin;mothafucking;mothafuckings;mothafucks;mother fucker;motherfuck;motherfucka;motherfucked;motherfucker;motherfuckers;motherfuckin;motherfucking;motherfuckings;motherfuckka;motherfucks;mound of venus;mr hands;mtherfucker;mthrfucker;mthrfucking;muff;muff diver;muffdiver;muffdiving;munging;murder;mutha;muthafecker;muthafuckaz;muthafucker;muthafuckker;muther;mutherfucker;mutherfucking;muthrfucking;n1gga;n1gger;nad;nads;naked;nambla;napalm;nappy;nawashi;nazi;nazism;negro;neonazi;nig nog;nigaboo;nigg3r;nigg4h;nigga;niggah;niggas;niggaz;nigger;niggers;niggle;niglet;nimphomania;nimrod;ninny;nipple;nipples;nob;nob jokey;nobhead;nobjocky;nobjokey;nooky;nsfw images;nude;nudity;numbnuts;nut sack;nutsack;nympho;nymphomania;octopussy;omorashi;one cup two girls;one guy one jar;opiate;opium;oral;orally;organ;orgasim;orgasims;orgasm;orgasmic;orgasms;orgies;orgy;ovary;ovum;ovums;p.u.s.s.y.;p0rn;paddy;paedophile;paki;panooch;pantie;panties;panty;pastie;pasty;pawn;pcp;pecker;peckerhead;pedo;pedobear;pedophile;pedophilia;pedophiliac;pee;peepee;pegging;penetrate;penetration;penial;penile;penis;penisbanger;penisfucker;penispuffer;perversion;peyote;phalli;phallic;phone sex;phonesex;phuck;phuk;phuked;phuking;phukked;phukking;phuks;phuq;piece of shit;pigfucker;pillowbiter;pimp;pimpis;pinko;piss;piss pig;pissed;pissed off;pisser;pissers;pisses;pissflaps;pissin;pissing;pissoff;piss-off;pisspig;playboy;pleasure chest;pms;polack;pole smoker;polesmoker;pollock;ponyplay;poof;poon;poonani;poonany;poontang;poop;poop chute;poopchute;poopuncher;porch monkey;porchmonkey;porn;porno;pornography;pornos;pot;potty;prick;pricks;prig;prince albert piercing;pron;prostitute;prude;pthc;pube;pubes;pubic;pubis;punanny;punany;punkass;punky;punta;puss;pusse;pussi;pussies;pussy;pussylicking;pussypounder;pussys;pust;puto;queaf;queef;queer;queerbait;queerhole;queero;queers;quicky;quim;racy;raghead;raging boner;rape;raped;raper;raping;rapist;raunch;rectal;rectum;rectus;reefer;reetard;reich;renob;retard;retarded;reverse cowgirl;revue;rimjaw;rimjob;rimming;ritard;rosy palm;rosy palm and her 5 sisters;rtard;r-tard;rum;rump;rumprammer;ruski;rusty trombone;s hit;s&m;s.h.i.t.;s.o.b.;s_h_i_t;s0b;sadism;sadist;sand nigger;sandler;sandnigger;sanger;santorum;scag;scantily;scat;schizo;schlong;scissoring;screw;screwed;screwing;scroat;scrog;scrot;scrote;scrotum;scrud;scum;seaman;seamen;seduce;seks;semen;sex;sexo;sexual;sexy;sh!+;sh!t;sh1t;s-h-1-t;shag;shagger;shaggin;shagging;shamedame;shaved beaver;shaved pussy;shemale;shi+;shibari;shit;s-h-i-t;shitass;shitbag;shitbagger;shitblimp;shitbrains;shitbreath;shitcanned;shitcunt;shitdick;shite;shiteater;shited;shitey;shitface;shitfaced;shitfuck;shitfull;shithead;shithole;shithouse;shiting;shitings;shits;shitspitter;shitstain;shitt;shitted;shitter;shitters;shittiest;shitting;shittings;shitty;shiz;shiznit;shota;shrimping;sissy;skag;skank;skeet;skullfuck;slag;slanteye;slave;sleaze;sleazy;slut;slutbag;slutdumper;slutkiss;sluts;smeg;smegma;smut;smutty;snatch;sniper;snowballing;snuff;s-o-b;sodom;sodomize;sodomy;son-of-a-bitch;souse;soused;spac;sperm;spic;spick;spik;spiks;splooge;splooge moose;spooge;spook;spread legs;spunk;steamy;stfu;stiffy;stoned;strap on;strapon;strappado;strip;strip club;stroke;stupid;style doggy;suck;suckass;sucked;sucking;sucks;suicide girls;sultry women;sumofabiatch;swastika;swinger;t1t;t1tt1e5;t1tties;tainted love;tampon;tard;taste my;tawdry;tea bagging;teabagging;teat;teets;teez;terd;teste;testee;testes;testical;testicle;testis;threesome;throating;thrust;thug;thundercunt;tied up;tight white;tinkle;tit;titfuck;titi;tits;titt;tittie5;tittiefucker;titties;titty;tittyfuck;tittyfucker;tittywank;titwank;toke;tongue in a;toots;topless;tosser;towelhead;tramp;tranny;transsexual;trashy;tribadism;tub girl;tubgirl;turd;tush;tushy;tw4t;twat;twathead;twatlips;twats;twatty;twatwaffle;twink;twinkie;two girls one cup;twunt;twunter;ugly;unclefucker;undies;undressing;unwed;upskirt;urethra play;urinal;urine;urophilia;uterus;uzi;v14gra;v1gra;vag;vagina;vajayjay;va-j-j;valium;venus mound;viagra;vibrator;violet wand;virgin;vixen;vjayjay;vodka;vomit;vorarephilia;voyeur;vulgar;vulva;w00se;wad;wang;wank;wanker;wankjob;wanky;wazoo;wedgie;weed;weenie;weewee;weiner;weirdo;wench;wet dream;wetback;wh0re;wh0reface;white power;whitey;whiz;whoar;whoralicious;whore;whorealicious;whorebag;whored;whoreface;whorehopper;whorehouse;whores;whoring;wigger;willies;willy;womb;woody;wop;wrapping men;wrinkled starfish;wtf;xrated;x-rated;xx;xxx;yaoi;yeasty;yellow showers;yiffy;yobbo;zoophile;zoophilia;zubb".split(";"),
    CANVAS_WIDTH =
    1920,
    CANVAS_HEIGHT = 1080,
    EDGEBOARD_X = 256,
    EDGEBOARD_Y = 84,
    PRIMARY_FONT = "RoundedMplus1c",
    FPS = 30,
    FPS_TIME = 1E3 / FPS,
    DISABLE_SOUND_MOBILE = !1,
    ENABLE_FULLSCREEN = !0,
    GAME_PLAYERIO_ID, GAME_NAME = "four_colors",
    MULTIPLAYER_TEST_LOCAL = !1,
    COMBINED_PLAYERS_MODE = !1,
    STATE_LOADING = 0,
    STATE_MENU = 1,
    STATE_HELP = 1,
    STATE_GAME = 3,
    STATE_SELECT_PLAYERS = 4,
    ON_MOUSE_DOWN = 0,
    ON_MOUSE_UP = 1,
    ON_MOUSE_OVER = 2,
    ON_MOUSE_OUT = 3,
    ON_DRAG_START = 4,
    ON_DRAG_END = 5,
    ON_CARD_DEALED = 6,
    ON_HOME = 7,
    ON_CHECK = 8,
    ON_NEXT = 9,
    MODE_EASY = 0,
    MODE_MEDIUM = 1,
    MODE_HARD = 2,
    ENABLE_CHECK_ORIENTATION, AD_SHOW_COUNTER, NUM_PLAYERS, STARTING_NUM_CARDS, CARD_WIDTH = 156,
    CARD_HEIGHT = 242,
    SOUNDTRACK_VOLUME_IN_GAME = .4,
    DEBUG_SHOW_CARDS = !1,
    CARD_SCORE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 20, 20, 20, 50, 50],
    NUM_PENALTY_CARDS = 2,
    NUM_WILD_CARDS = 3,
    GAME_SCORE_WIN = 250,
    CPU_FORGET_TO_CLICK_UNO = [10, 0, 0],
    PLAYER_NUM_CARDS_WARNING = 4,
    BOTTOM = 0,
    TOP = 1,
    LEFT = 2,
    RIGHT = 3,
    HAND_POS = [];
HAND_POS.num_player_2 = [{
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2 + 350,
    side: BOTTOM
}, {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2 - 350,
    side: TOP
}];
HAND_POS.num_player_3 = [{
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2 + 350,
    side: BOTTOM
}, {
    x: CANVAS_WIDTH / 2 - 650,
    y: CANVAS_HEIGHT / 2 - 40,
    side: LEFT
}, {
    x: CANVAS_WIDTH / 2 + 650,
    y: CANVAS_HEIGHT / 2,
    side: RIGHT
}];
HAND_POS.num_player_4 = [{
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2 + 350,
    side: BOTTOM
}, {
    x: CANVAS_WIDTH / 2 - 650,
    y: CANVAS_HEIGHT / 2 - 40,
    side: LEFT
}, {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2 - 350,
    side: TOP
}, {
    x: CANVAS_WIDTH / 2 + 650,
    y: CANVAS_HEIGHT / 2 - 40,
    side: RIGHT
}];
var FOTOGRAM_COLOR = 52,
    FOTOGRAM_DRAW_FOUR = 53,
    ON_COLOR_SELECTED = 0,
    ACTION_NEXT_TURN = 0,
    ACTION_USE_CARD = 1,
    ACTION_ON_SHUFFLECARDS = 2,
    ACTION_ON_DRAWCARDS = 3,
    ACTION_ON_UNO_CLICK = 4,
    ACTION_SELECT_COLOR = 5,
    ACTION_DRAW_FOUR = 6,
    ACTION_BLOCK_TURN = 7,
    ACTION_INVERT_TURN = 8,
    ACTION_DRAW_TWO_COLORED = 9,
    EFFECT_SELECT_COLOR = 0,
    EFFECT_DRAW_FOUR = 1,
    EFFECT_STOP = 2,
    EFFECT_INVERT_TURN = 3,
    EFFECT_DRAW_TWO_COLORED = 4,
    EFFECT_NORMAL_CARD = 5,
    ON_APPLY_EFFECT = 0,
    ON_APPLY_PENALITY = 1,
    ON_UNO_CLICK = 2,
    DRAW_TYPE_NORMAL = 0,
    DRAW_TYPE_PENALITY = 1,
    DRAW_TYPE_DRAW2_COLORED =
    2,
    DRAW_TYPE_DRAW4 = 3,
    GAME_STATE_DEALING = "dealing",
    GAME_STATE_TURN_START = "turn_start",
    GAME_STATE_DRAW = "draw",
    GAME_STATE_CHOOSE_COLOR = "choose_color",
    GAME_STATE_STACK_MODE = "stack_mode",
    GAME_STATE_END = "game_end";

function CPreloader() {
    var a, d, b, e, c, f, g, h, l, k;
    this._init = function() {
        s_oSpriteLibrary.init(this._onImagesLoaded, this._onAllImagesLoaded, this);
        s_oSpriteLibrary.addSprite("progress_bar", "./sprites/progress_bar.png");
        s_oSpriteLibrary.addSprite("200x200", "./sprites/200x200.jpg");
        s_oSpriteLibrary.addSprite("but_start", "./sprites/but_start.png");
        s_oSpriteLibrary.loadSprites();
        k = new createjs.Container;
        s_oStage.addChild(k)
    };
    this.unload = function() {
        k.removeAllChildren();
        l.unload()
    };
    this._onImagesLoaded = function() {};
    this._onAllImagesLoaded = function() {
        this.attachSprites();
        s_oMain.preloaderReady()
    };
    this.attachSprites = function() {
        var m = new createjs.Shape;
        m.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        k.addChild(m);
        m = s_oSpriteLibrary.getSprite("200x200");
        g = createBitmap(m);
        g.regX = .5 * m.width;
        g.regY = .5 * m.height;
        g.x = CANVAS_WIDTH / 2;
        g.y = CANVAS_HEIGHT / 2 - 180;
        k.addChild(g);
        h = new createjs.Shape;
        h.graphics.beginFill("rgba(0,0,0,0.01)").drawRoundRect(g.x - 100, g.y - 100, 200, 200, 10);
        k.addChild(h);
        g.mask = h;
        m = s_oSpriteLibrary.getSprite("progress_bar");
        e = createBitmap(m);
        e.x = CANVAS_WIDTH / 2 - m.width / 2;
        e.y = CANVAS_HEIGHT / 2 + 50;
        k.addChild(e);
        a = m.width;
        d = m.height;
        c = new createjs.Shape;
        c.graphics.beginFill("rgba(0,0,0,0.01)").drawRect(e.x, e.y, 1, d);
        k.addChild(c);
        e.mask = c;
        b = new createjs.Text("", "30px " + PRIMARY_FONT, "#fff");
        b.x = CANVAS_WIDTH / 2;
        b.y = CANVAS_HEIGHT / 2 + 100;
        b.textBaseline = "alphabetic";
        b.textAlign = "center";
        k.addChild(b);
        m = s_oSpriteLibrary.getSprite("but_start");
        l = new CTextButton(CANVAS_WIDTH / 2, CANVAS_HEIGHT /
            2, m, TEXT_PRELOADER_CONTINUE, "Arial", "#000", "bold 50", k);
        l.addEventListener(ON_MOUSE_UP, this._onButStartRelease, this);
        l.setVisible(!1);
        f = new createjs.Shape;
        f.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        k.addChild(f);
        createjs.Tween.get(f).to({
            alpha: 0
        }, 500).call(function() {
            createjs.Tween.removeTweens(f);
            k.removeChild(f)
        })
    };
    this._onButStartRelease = function() {
        s_oMain.onRemovePreloader()
    };
    this.refreshLoader = function(m) {
        b.text = m + "%";
        100 === m && (s_oMain.onRemovePreloader(), b.visible = !1, e.visible = !1);
        c.graphics.clear();
        m = Math.floor(m * a / 100);
        c.graphics.beginFill("rgba(0,0,0,0.01)").drawRect(e.x, e.y, m, d)
    };
    this._init()
}

function CMain(a) {
    var d, b = 0,
        e = 0,
        c = STATE_LOADING,
        f, g;
    this.initContainer = function() {
        s_oCanvas = document.getElementById("canvas");
        s_oStage = new createjs.Stage(s_oCanvas);
        s_oStage.preventSelection = !0;
        createjs.Touch.enable(s_oStage, !0);
        s_bMobile = isMobile();
        !1 === s_bMobile && (s_oStage.enableMouseOver(FPS), $("body").on("contextmenu", "#canvas", function(l) {
            return !1
        }));
        s_iPrevTime = (new Date).getTime();
        createjs.Ticker.addEventListener("tick", this._update);
        createjs.Ticker.framerate = FPS;
        navigator.userAgent.match(/Windows Phone/i) &&
            (DISABLE_SOUND_MOBILE = !0);
        s_oSpriteLibrary = new CSpriteLibrary;
        s_oNetworkManager = new CNetworkManager;
        PokiSDK.init().then(function() {
            f = new CPreloader
        })["catch"](function() {
            f = new CPreloader
        })
    };
    this.preloaderReady = function() {
        PokiSDK.gameLoadingStart();
        this._loadImages();
        !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || this._initSounds();
        d = !0
    };
    this.soundLoaded = function() {
        b++;
        f.refreshLoader(Math.floor(b / e * 100));
        PokiSDK.gameLoadingProgress({
            percentageDone: b / e
        })
    };
    this._initSounds = function() {
        Howler.mute(!s_bAudioActive);
        s_aSoundsInfo = [];
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "soundtrack",
            loop: !0,
            volume: 1,
            ingamename: "soundtrack"
        });
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "click",
            loop: !1,
            volume: 1,
            ingamename: "click"
        });
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "game_over",
            loop: !1,
            volume: 1,
            ingamename: "game_over"
        });
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "card_dealing",
            loop: !1,
            volume: 1,
            ingamename: "card_dealing"
        });
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "snap",
            loop: !1,
            volume: 1,
            ingamename: "snap"
        });
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "card",
            loop: !1,
            volume: 1,
            ingamename: "card"
        });
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "special_card",
            loop: !1,
            volume: 1,
            ingamename: "special_card"
        });
        s_aSoundsInfo.push({
            path: "./sounds/",
            filename: "change_color",
            loop: !1,
            volume: 1,
            ingamename: "change_color"
        });
        e += s_aSoundsInfo.length;
        s_aSounds = [];
        for (var l = 0; l < s_aSoundsInfo.length; l++) this.tryToLoadSound(s_aSoundsInfo[l], !1)
    };
    this.tryToLoadSound = function(l, k) {
        setTimeout(function() {
            s_aSounds[l.ingamename] = new Howl({
                src: [l.path +
                    l.filename + ".mp3"
                ],
                autoplay: !1,
                preload: !0,
                loop: l.loop,
                volume: l.volume,
                onload: s_oMain.soundLoaded,
                onloaderror: function(m, p) {
                    for (var n = 0; n < s_aSoundsInfo.length; n++)
                        if (m === s_aSounds[s_aSoundsInfo[n].ingamename]._sounds[0]._id) {
                            s_oMain.tryToLoadSound(s_aSoundsInfo[n], !0);
                            break
                        }
                },
                onplayerror: function(m) {
                    for (var p = 0; p < s_aSoundsInfo.length; p++)
                        if (m === s_aSounds[s_aSoundsInfo[p].ingamename]._sounds[0]._id) {
                            s_aSounds[s_aSoundsInfo[p].ingamename].once("unlock", function() {
                                s_aSounds[s_aSoundsInfo[p].ingamename].play();
                                "soundtrack" === s_aSoundsInfo[p].ingamename && null !== s_oGame && setVolume("soundtrack", SOUNDTRACK_VOLUME_IN_GAME)
                            });
                            break
                        }
                }
            })
        }, k ? 200 : 0)
    };
    this._loadImages = function() {
        s_oSpriteLibrary.init(this._onImagesLoaded, this._onAllImagesLoaded, this);
        s_oSpriteLibrary.addSprite("msg_box", "./sprites/msg_box.png");
        s_oSpriteLibrary.addSprite("credits_panel", "./sprites/credits_panel.png");
        s_oSpriteLibrary.addSprite("select_color_panel", "./sprites/select_color_panel.png");
        s_oSpriteLibrary.addSprite("ctl_logo", "./sprites/ctl_logo.png");
        s_oSpriteLibrary.addSprite("but_info", "./sprites/but_info.png");
        s_oSpriteLibrary.addSprite("but_yes_big", "./sprites/but_yes_big.png");
        s_oSpriteLibrary.addSprite("but_exit_big", "./sprites/but_exit_big.png");
        s_oSpriteLibrary.addSprite("but_restart", "./sprites/but_restart.png");
        s_oSpriteLibrary.addSprite("but_home", "./sprites/but_home.png");
        s_oSpriteLibrary.addSprite("but_uno", "./sprites/but_uno.png");
        s_oSpriteLibrary.addSprite("but_p2", "./sprites/but_p2.png");
        s_oSpriteLibrary.addSprite("but_p3", "./sprites/but_p3.png");
        s_oSpriteLibrary.addSprite("but_p4", "./sprites/but_p4.png");
        s_oSpriteLibrary.addSprite("but_red", "./sprites/_oButRed.png");
        s_oSpriteLibrary.addSprite("but_green", "./sprites/_oButGreen.png");
        s_oSpriteLibrary.addSprite("but_blue", "./sprites/_oButBlue.png");
        s_oSpriteLibrary.addSprite("but_yellow", "./sprites/_oButYellow.png");
        s_oSpriteLibrary.addSprite("stop_turn", "./sprites/stop_turn.png");
        s_oSpriteLibrary.addSprite("bg_menu", "./sprites/bg_menu.jpg");
        s_oSpriteLibrary.addSprite("bg_game", "./sprites/bg_game.jpg");
        s_oSpriteLibrary.addSprite("bg_select_players", "./sprites/bg_select_players.jpg");
        s_oSpriteLibrary.addSprite("but_exit", "./sprites/but_exit.png");
        s_oSpriteLibrary.addSprite("audio_icon", "./sprites/audio_icon.png");
        s_oSpriteLibrary.addSprite("but_fullscreen", "./sprites/but_fullscreen.png");
        s_oSpriteLibrary.addSprite("but_arrow", "./sprites/arrow.png");
        s_oSpriteLibrary.addSprite("but_skip", "./sprites/but_skip.png");
        s_oSpriteLibrary.addSprite("line_player", "./sprites/line_players.png");
        s_oSpriteLibrary.addSprite("cards",
            "./sprites/cards.png");
        s_oSpriteLibrary.addSprite("colors", "./sprites/colors.png");
        s_oSpriteLibrary.addSprite("draw_four_anim", "./sprites/draw_4.png");
        s_oSpriteLibrary.addSprite("draw_two_anim", "./sprites/draw_2.png");
        s_oSpriteLibrary.addSprite("stop_turn_anim", "./sprites/stop_turn.png");
        s_oSpriteLibrary.addSprite("clock_wise_anim", "./sprites/change_clockwise.png");
        s_oSpriteLibrary.addSprite("change_color", "./sprites/change_color.png");
        s_oSpriteLibrary.addSprite("cloud_uno", "./sprites/cloud.png");
        s_oSpriteLibrary.addSprite("finger", "./sprites/finger.png");
        s_oSpriteLibrary.addSprite("shuffle_anim", "./sprites/shuffle_anim.png");
        s_oSpriteLibrary.addSprite("local_but", "./sprites/local_but.png");
        s_oSpriteLibrary.addSprite("multiplayer_but", "./sprites/multiplayer_but.png");
        s_oSpriteLibrary.addSprite("but_next", "./sprites/but_next.png");
        s_oSpriteLibrary.addSprite("but_show", "./sprites/but_show.png");
        s_oSpriteLibrary.addSprite("score_icon", "./sprites/score_icon.png");
        s_oSpriteLibrary.addSprite("info_label",
            "./sprites/info_label.png");
        s_oSpriteLibrary.addSprite("cup_icon", "./sprites/cup_icon.png");
        s_oSpriteLibrary.addSprite("but_easy", "./sprites/but_easy.png");
        s_oSpriteLibrary.addSprite("but_medium", "./sprites/but_medium.png");
        s_oSpriteLibrary.addSprite("but_hard", "./sprites/but_hard.png");
        e += s_oSpriteLibrary.getNumSprites();
        s_oSpriteLibrary.loadSprites()
    };
    this._onImagesLoaded = function() {
        b++;
        var l = Math.floor(b / e * 100);
        PokiSDK.gameLoadingProgress({
            percentageDone: b / e
        });
        f.refreshLoader(l)
    };
    this._onAllImagesLoaded =
        function() {};
    this.onRemovePreloader = function() {
        PokiSDK.gameLoadingFinished();
        f.unload();
        s_oSoundtrack = playSound("soundtrack", 1, !0);
        this.gotoMenu()
    };
    this.pokiShowCommercial = function(l) {
        s_bAdShown = !0;
        s_oMain.stopUpdate();
        PokiSDK.commercialBreak().then(function() {
            s_bAdShown = !1;
            s_oMain.startUpdate();
            l && l()
        })
    };
    this.gotoMenu = function() {
        new CMenu;
        c = STATE_MENU
    };
    this.gotoSelectPlayers = function() {
        new CSelectPlayers;
        c = STATE_SELECT_PLAYERS
    };
    this.gotoGame = function() {
        s_oGame = g = new CGameSingle(h);
        c = STATE_GAME
    };
    this.gotoGameMulti = function(l) {
        NUM_PLAYERS = l;
        s_oGame = g = new CGameMulti(h);
        c = STATE_GAME
    };
    this.gotoGameWithBot = function() {
        NUM_PLAYERS = 2;
        s_oGame = g = new CGameSingleWithBot(h);
        c = STATE_GAME
    };
    this.gotoHelp = function() {
        new CHelp;
        c = STATE_HELP
    };
    this.stopUpdate = function() {
        !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || Howler.mute(!0)
    };
    this.startUpdate = function() {
        !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || !s_bAudioActive || s_bAdShown || Howler.mute(!1)
    };
    this._update = function(l) {
        if (!1 !== d) {
            var k = (new Date).getTime();
            s_iTimeElaps =
                k - s_iPrevTime;
            s_iCntTime += s_iTimeElaps;
            s_iCntFps++;
            s_iPrevTime = k;
            1E3 <= s_iCntTime && (s_iCurFps = s_iCntFps, s_iCntTime -= 1E3, s_iCntFps = 0);
            c === STATE_GAME && g.update();
            s_oStage.update(l)
        }
    };
    s_oMain = this;
    var h = a;
    ENABLE_CHECK_ORIENTATION = !0;
    ENABLE_FULLSCREEN = !1;
    STARTING_NUM_CARDS = 7;
    GAME_PLAYERIO_ID = a.playerIO_ID;
    s_bAudioActive = !0;
    this.initContainer()
}
var s_bMobile, s_bAudioActive = !0,
    s_iCntTime = 0,
    s_iTimeElaps = 0,
    s_iPrevTime = 0,
    s_iCntFps = 0,
    s_iCurFps = 0,
    s_bFullscreen = !1,
    s_oDrawLayer, s_oStage, s_oMain, s_oSpriteLibrary, s_oSoundtrack = null,
    s_oCanvas, s_bFirstGame = !0,
    s_aSounds, s_aSoundsInfo, s_oNetworkManager, s_bMultiplayer, s_bPlayWithBot, s_oGame, s_bPokiFirstTimePlay = !0,
    s_iNumPlayersSingleMode = 2,
    s_iDifficulty = MODE_MEDIUM,
    s_bAdShown = !1;

function CPanelTutorial() {
    var a, d, b, e, c, f, g;
    this.init = function() {
        g = new createjs.Container;
        f = 0;
        a = new createjs.Container;
        a.x = CANVAS_WIDTH / 2;
        a.y = CANVAS_HEIGHT / 2;
        d = new createBitmap(s_oSpriteLibrary.getSprite("msg_box"));
        d.regX = 398;
        d.regY = 258.5;
        d.alpha = .8;
        a.addChild(d);
        s_oStage.addChild(a);
        b = new CGfxButton(a.getBounds().width / 2 - 50, 0, s_oSpriteLibrary.getSprite("but_arrow"), a);
        b.addEventListener(ON_MOUSE_DOWN, this.onButNext, this);
        var h = s_oSpriteLibrary.getSprite("but_arrow");
        e = new CGfxButton(-(a.getBounds().width /
            2 - 50), 0, h, a);
        e.addEventListener(ON_MOUSE_DOWN, this.onButBack, this);
        e.getButtonImage().rotation = 180;
        c = new CGfxButton(a.getBounds().width / 2 - 53, a.getBounds().height / 2 - 53, s_oSpriteLibrary.getSprite("but_skip"), a);
        c.addEventListener(ON_MOUSE_DOWN, this.onButSkip, this);
        this.loadPage(f)
    };
    this.loadPage = function(h) {
        switch (h) {
            case 0:
                e.setVisible(!1);
                new CTLText(g, -350, -205, 700, 60, 60, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, TEXT_WELCOME, !0, !0, !0, !1);
                new CTLText(g, -105, -120, 400, 240, 50, "center", "#fff", PRIMARY_FONT,
                    1.2, 0, 0, sprintf(TEXT_TUTORIAL1, GAME_SCORE_WIN), !0, !0, !0, !1);
                h = new CCard(-215, 0, g, "card_1_7", 0, 0);
                h.setAnimTutorial("tutorial");
                a.addChild(g);
                break;
            case 1:
                e.setVisible(!0);
                new CTLText(g, -105, -120, 400, 240, 50, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, sprintf(TEXT_TUTORIAL2, CARD_SCORE[12]), !0, !0, !0, !1);
                h = new CCard(-215, 0, g, "card_0_12", 0, 0);
                h.setAnimTutorial("draw2tutorial");
                break;
            case 2:
                new CTLText(g, -105, -105, 400, 210, 50, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, sprintf(TEXT_TUTORIAL3, CARD_SCORE[10]), !0, !0, !0, !1);
                h = new CCard(-215, 0, g, "card_1_7", 0, 0);
                h.setAnimTutorial("stopTurnTutorial");
                break;
            case 3:
                new CTLText(g, -105, -105, 400, 210, 50, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, sprintf(TEXT_TUTORIAL4, CARD_SCORE[11]), !0, !0, !0, !1);
                h = new CCard(-215, 0, g, "card_1_7", 0, 0);
                h.setAnimTutorial("changeClockWiseTutorial");
                break;
            case 4:
                new CTLText(g, -105, -120, 400, 240, 50, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, sprintf(TEXT_TUTORIAL5, CARD_SCORE[13]), !0, !0, !0, !1);
                h = new CCard(-215, 0, g, FOTOGRAM_COLOR, 0, 0);
                h.instantShow();
                break;
            case 5:
                b.setVisible(!0);
                new CTLText(g, -105, -120, 400, 240, 50, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, sprintf(TEXT_TUTORIAL6, CARD_SCORE[14]), !0, !0, !0, !1);
                h = new CCard(-215, 0, g, FOTOGRAM_DRAW_FOUR, 0, 0);
                h.instantShow();
                break;
            case 6:
                b.setVisible(!1), new CTLText(g, -105, -120, 400, 240, 50, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, sprintf(TEXT_TUTORIAL7, NUM_PENALTY_CARDS), !0, !0, !0, !1), h = new createBitmap(s_oSpriteLibrary.getSprite("but_uno")), h.regX = 50, h.regY = 50.5, h.x = -215, h.scaleX = 1.5, h.scaleY = 1.5, g.addChild(h)
        }
    };
    this.onButNext = function() {
        f++;
        g.removeAllChildren();
        this.loadPage(f)
    };
    this.onButBack = function() {
        f--;
        g.removeAllChildren();
        this.loadPage(f)
    };
    this.onButSkip = function() {
        s_oStage.removeChild(a);
        s_oGame._startGame()
    };
    this.init()
}

function CTurnManager() {
    var a, d, b, e, c;
    this.init = function() {
        a = !0;
        for (var f = [], g = 0; g < NUM_PLAYERS; g++) f.push(g);
        c = new CircularList(f);
        e = c.current();
        b = c.current();
        d = c.getNext();
        s_oTurnManager = this
    };
    this.changeClockWise = function() {
        a = !0 === a ? !1 : !0
    };
    this.nextTurn = function() {
        !0 === a ? (c.next(), b = c.current(), d = c.getNext()) : (c.prev(), b = c.current(), d = c.getPrev())
    };
    this.prevTurn = function() {
        !0 === a ? (c.prev(), b = c.current(), d = c.getNext()) : (c.next(), b = c.current(), d = c.getPrev())
    };
    this.setTurn = function(f) {
        c.setCurrent(f);
        b = c.current();
        d = !0 === a ? c.getNext() : c.getPrev()
    };
    this.setFirstPlayerToBegin = function() {
        do e++, e === NUM_PLAYERS && (e = 0); while (null === c.setCurrent(e));
        this.setTurn(e)
    };
    this.getFirstPlayerToBegin = function() {
        return e
    };
    this.resetClockWise = function() {
        a = !0
    };
    this.resetFirstPlayer = function() {
        e = -1
    };
    this.getTurn = function() {
        return b
    };
    this.getNextPlayer = function() {
        return d
    };
    this.getClockWise = function() {
        return a
    };
    this.removePlayer = function(f) {
        f === b ? (a ? this.prevTurn() : this.nextTurn(), c.removeElement(f)) : (c.removeElement(f),
            c.setCurrent(b))
    };
    this.init()
}
s_oTurnManager = null;

function CAnimation() {
    var a, d, b, e, c, f, g;
    this.init = function() {
        f = !1;
        var h = s_oSpriteLibrary.getSprite("draw_four_anim");
        h = {
            images: [h],
            frames: {
                width: 292,
                height: 290,
                regX: 146,
                regY: 145
            },
            animations: {
                anim: {
                    frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
                    next: "stop",
                    speed: .8
                },
                reverse: {
                    frames: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
                    next: [0],
                    speed: .8
                },
                stop: [13]
            }
        };
        h = new createjs.SpriteSheet(h);
        a = new createjs.Sprite(h, 0);
        h = s_oSpriteLibrary.getSprite("draw_two_anim");
        h = {
            images: [h],
            frames: {
                width: 292,
                height: 322,
                regX: 146,
                regY: 161
            },
            animations: {
                anim: {
                    frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
                    next: "stop",
                    speed: .8
                },
                reverse: {
                    frames: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
                    next: [0],
                    speed: .8
                },
                stop: [13]
            }
        };
        h = new createjs.SpriteSheet(h);
        d = new createjs.Sprite(h, 0);
        h = s_oSpriteLibrary.getSprite("stop_turn_anim");
        b = new createBitmap(h, 292, 300);
        h = s_oSpriteLibrary.getSprite("clock_wise_anim");
        e = new createBitmap(h, 292, 300);
        h = s_oSpriteLibrary.getSprite("change_color");
        h = {
            images: [h],
            frames: {
                width: 328,
                height: 315,
                regX: 164,
                regY: 157.5
            },
            animations: {
                anim: {
                    frames: [0,
                        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16
                    ],
                    next: "anim",
                    speed: .8
                },
                stop: [16],
                color_0: {
                    frames: [0, 1, 2, 3, 4, 5, 6],
                    speed: .8
                },
                color_1: {
                    frames: [0, 1, 2],
                    speed: .8
                },
                color_2: {
                    frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
                    speed: .8
                },
                color_3: {
                    frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                    speed: .8
                }
            }
        };
        h = new createjs.SpriteSheet(h);
        c = new createjs.Sprite(h, 0);
        h = s_oSpriteLibrary.getSprite("shuffle_anim");
        h = {
            images: [h],
            frames: {
                width: 403,
                height: 386,
                regX: 201.5,
                regY: 193
            },
            animations: {
                anim: {
                    frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
                    next: "anim"
                },
                idle: [17]
            }
        };
        h = new createjs.SpriteSheet(h);
        g = new createjs.Sprite(h, "idle")
    };
    this.drawFourAnim = function(h, l, k, m) {
        a.alpha = 0;
        a.x = CANVAS_WIDTH / 2;
        a.y = CANVAS_HEIGHT / 2;
        a.scaleX = .01;
        a.scaleY = .01;
        s_oStage.addChild(a);
        a.stop();
        playSound("special_card", .5, !1);
        (new createjs.Tween.get(a)).to({
            alpha: 1,
            scaleX: 1.4,
            scaleY: 1.4
        }, 200, createjs.Ease.cubicOut).wait(200).call(function() {
            a.gotoAndPlay("anim")
        }).wait(1E3).call(function() {
            a.gotoAndPlay("reverse")
        }).wait(200).to({
                alpha: 0,
                scaleX: .01,
                scaleY: .01
            }, 200,
            createjs.Ease.cubicIn).call(function() {
            s_oStage.removeChild(a);
            s_oGame.drawCardsTween(h, l, k, m)
        })
    };
    this.drawTwoAnim = function(h, l, k, m) {
        d.alpha = 0;
        d.x = CANVAS_WIDTH / 2;
        d.y = CANVAS_HEIGHT / 2;
        d.scaleX = .01;
        d.scaleY = .01;
        s_oStage.addChild(d);
        d.stop();
        playSound("special_card", .5, !1);
        (new createjs.Tween.get(d)).to({
            alpha: 1,
            scaleX: 1.4,
            scaleY: 1.4
        }, 200, createjs.Ease.cubicOut).wait(200).call(function() {
            d.gotoAndPlay("anim");
            setVolume("special_card", .2)
        }).wait(1E3).call(function() {
            d.gotoAndPlay("reverse");
            setVolume("special_card",
                .1)
        }).wait(200).to({
            alpha: 0,
            scaleX: .01,
            scaleY: .01
        }, 200, createjs.Ease.cubicIn).call(function() {
            s_oStage.removeChild(d);
            s_oGame.drawCardsTween(h, l, k, m)
        })
    };
    this.stopTurn = function() {
        return new Promise(function(h, l) {
            b.alpha = 0;
            b.regX = 146;
            b.regY = 150;
            b.x = CANVAS_WIDTH / 2;
            b.y = CANVAS_HEIGHT / 2;
            b.scaleX = .01;
            b.scaleY = .01;
            s_oStage.addChild(b);
            playSound("game_over", 1, !1);
            (new createjs.Tween.get(b)).to({
                alpha: 1,
                scaleX: 2,
                scaleY: 2
            }, 200, createjs.Ease.cubicOut).to({
                scaleX: 1.6,
                scaleY: 1.6
            }, 200).to({
                scaleX: 2,
                scaleY: 2
            }, 200).to({
                scaleX: 1.6,
                scaleY: 1.6
            }, 200).to({
                scaleX: 2,
                scaleY: 2
            }, 200).to({
                alpha: 0,
                scaleX: .01,
                scaleY: .01
            }, 200, createjs.Ease.cubicIn).call(function() {
                s_oStage.removeChild(b);
                h()
            })
        })
    };
    this.changeClockWise = function(h) {
        return new Promise(function(l, k) {
            e.alpha = 0;
            e.rotation = 0;
            e.regX = 146;
            e.regY = 150;
            e.x = CANVAS_WIDTH / 2;
            e.y = CANVAS_HEIGHT / 2;
            e.scaleX = .01;
            e.scaleY = .01;
            s_oStage.addChild(e);
            playSound("special_card", .5, !1);
            !1 === h ? (new createjs.Tween.get(e)).to({
                alpha: 1,
                scaleX: 2,
                scaleY: 2
            }, 200, createjs.Ease.cubicOut).to({
                rotation: 360
            }, 500).wait(500).to({
                    rotation: -360
                },
                500).wait(500).to({
                alpha: 0,
                scaleX: .01,
                scaleY: .01
            }, 200, createjs.Ease.cubicIn).call(function() {
                s_oStage.removeChild(e);
                l()
            }) : (new createjs.Tween.get(e)).to({
                alpha: 1,
                scaleX: 2,
                scaleY: 2
            }, 200, createjs.Ease.cubicOut).to({
                rotation: -360
            }, 500).wait(500).to({
                rotation: 360
            }, 500).wait(500).to({
                alpha: 0,
                scaleX: .01,
                scaleY: .01
            }, 200, createjs.Ease.cubicIn).call(function() {
                s_oStage.removeChild(e);
                l()
            })
        })
    };
    this.changeColor = function(h) {
        return new Promise(function(l, k) {
            c.alpha = 0;
            c.x = CANVAS_WIDTH / 2;
            c.y = CANVAS_HEIGHT / 2;
            c.scaleX =
                .01;
            c.scaleY = .01;
            s_oStage.addChild(c);
            c.stop();
            playSound("change_color", .5, !1);
            (new createjs.Tween.get(c)).to({
                alpha: 1,
                scaleX: 1.4,
                scaleY: 1.4
            }, 200, createjs.Ease.cubicOut).call(function() {
                c.gotoAndPlay("anim")
            }).wait(1300).call(function() {
                f = !0;
                c.on("animationend", s_oCAnimation.endAnimation, s_oCAnimation, !1, l);
                c.gotoAndStop(16);
                c.gotoAndPlay("color_" + h)
            })
        })
    };
    this.endAnimation = function(h, l) {
        !0 === f && (stopSound("change_color"), playSound("special_card", 1, !1), f = !1, c.removeAllEventListeners(), c.stop(), (new createjs.Tween.get(c)).to({
            scaleX: 2,
            scaleY: 2
        }, 250).to({
            scaleX: 1.4,
            scaleY: 1.4
        }, 250).to({
            scaleX: 2,
            scaleY: 2
        }, 250).to({
            scaleX: 1.4,
            scaleY: 1.4
        }, 250).to({
            alpha: 0,
            scaleX: .1,
            scaleY: .1
        }, 200, createjs.Ease.cubicIn).call(function() {
            s_oStage.removeChild(c);
            c.gotoAndStop(0);
            l()
        }))
    };
    this.shuffleAnimation = function() {
        return new Promise(function(h, l) {
            g.alpha = 0;
            g.x = CANVAS_WIDTH / 2;
            g.y = CANVAS_HEIGHT / 2;
            g.scaleX = .01;
            g.scaleY = .01;
            s_oStage.addChild(g);
            g.stop();
            (new createjs.Tween.get(g)).to({
                alpha: 1,
                scaleX: 1.6,
                scaleY: 1.6
            }, 400, createjs.Ease.cubicOut).call(function() {
                g.gotoAndPlay("anim");
                playSound("card_dealing", 1, !0)
            }).wait(1700).call(function() {
                g.gotoAndStop("idle");
                stopSound("change_color")
            }).to({
                alpha: 0,
                scaleX: .01,
                scaleY: .01
            }, 300, createjs.Ease.cubicIn).call(function() {
                s_oStage.removeChild(g);
                stopSound("card_dealing");
                h()
            })
        })
    };
    this.init();
    s_oCAnimation = this
}
s_oCAnimation = null;

function CMenu() {
    var a, d, b, e, c, f, g, h, l, k, m, p = null,
        n = null,
        r, z, w;
    this._init = function() {
        console.clear();
        g = createBitmap(s_oSpriteLibrary.getSprite("bg_menu"));
        s_oStage.addChild(g);
        var v = CANVAS_WIDTH / 2 - 400,
            B = CANVAS_HEIGHT - 250,
            u = s_oSpriteLibrary.getSprite("local_but");
        r = new CGfxButton(v, B, u, s_oStage);
        r.addEventListener(ON_MOUSE_UP, this._onButLocalRelease, this);
        v = CANVAS_WIDTH / 2 + 400;
        B = CANVAS_HEIGHT - 250;
        u = s_oSpriteLibrary.getSprite("multiplayer_but");
        z = new CGfxButton(v, B, u, s_oStage);
        z.addEventListener(ON_MOUSE_UP,
            this._onButMultiplayerRelease, this);
        u = s_oSpriteLibrary.getSprite("but_info");
        c = u.width / 2 + 10;
        f = u.height / 2 + 10;
        k = new CGfxButton(CANVAS_WIDTH / 2, CANVAS_HEIGHT - 240, u, s_oStage);
        k.addEventListener(ON_MOUSE_UP, this._onCreditsBut, this);
        if (!1 === DISABLE_SOUND_MOBILE || !1 === s_bMobile) u = s_oSpriteLibrary.getSprite("audio_icon"), b = CANVAS_WIDTH - u.height / 2 - 10, e = u.height / 2 + 10, l = new CToggle(b, e, u, s_bAudioActive, s_oStage), l.addEventListener(ON_MOUSE_UP, this._onAudioToggle, this);
        u = window.document;
        v = u.documentElement;
        p =
            v.requestFullscreen || v.mozRequestFullScreen || v.webkitRequestFullScreen || v.msRequestFullscreen;
        n = u.exitFullscreen || u.mozCancelFullScreen || u.webkitExitFullscreen || u.msExitFullscreen;
        !1 === ENABLE_FULLSCREEN && (p = !1);
        p && screenfull.isEnabled && (u = s_oSpriteLibrary.getSprite("but_fullscreen"), a = c + u.width / 2 + 10, d = f, m = new CToggle(a, d, u, s_bFullscreen, s_oStage), m.addEventListener(ON_MOUSE_UP, this._onFullscreen, this));
        h = new createjs.Shape;
        h.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        s_oStage.addChild(h);
        createjs.Tween.get(h).to({
            alpha: 0
        }, 1E3).call(function() {
            h.visible = !1
        });
        null !== s_oSoundtrack && setVolume("soundtrack", 1);
        this.refreshButtonPos()
    };
    this.unload = function() {
        r.unload();
        z.unload();
        h.visible = !1;
        k.unload();
        if (!1 === DISABLE_SOUND_MOBILE || !1 === s_bMobile) l.unload(), l = null;
        p && screenfull.isEnabled && m.unload();
        s_oStage.removeAllChildren();
        s_oMenu = null
    };
    this.refreshButtonPos = function() {
        k.setPosition(c + s_iOffsetX, s_iOffsetY + f);
        !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || l.setPosition(b - s_iOffsetX, s_iOffsetY +
            e);
        p && screenfull.isEnabled && m.setPosition(a + s_iOffsetX, d + s_iOffsetY)
    };
    this.resetFullscreenBut = function() {
        p && screenfull.isEnabled && m.setActive(s_bFullscreen)
    };
    this._onFullscreen = function() {
        s_bFullscreen ? n.call(window.document) : p.call(window.document.documentElement);
        sizeHandler()
    };
    this._onAudioToggle = function() {
        Howler.mute(s_bAudioActive);
        s_bAudioActive = !s_bAudioActive
    };
    this._onCreditsBut = function() {
        new CCreditsPanel
    };
    this._onButLocalRelease = function() {
        s_oMain.pokiShowCommercial(function() {
            s_bPlayWithBot =
                s_bMultiplayer = !1;
            s_oMenu.unload();
            $(s_oMain).trigger("start_session");
            s_oMain.gotoSelectPlayers();
            s_bPokiFirstTimePlay = !1
        })
    };
    this._onButMultiplayerRelease = function() {
        $(s_oMain).trigger("start_session");
        s_bMultiplayer = !0;
        s_bPlayWithBot = !1;
        s_oNetworkManager.addEventListener(ON_MATCHMAKING_CONNECTION_SUCCESS, this._onMatchmakingConnected);
        s_oNetworkManager.addEventListener(ON_GAMEROOM_CONNECTION_SUCCESS, this.clearBotCheck);
        s_oNetworkManager.addEventListener(ON_BACK_FROM_A_ROOM, this.clearBotCheck);
        s_oNetworkManager.addEventListener(ON_LOGIN_SUCCESS,
            s_oNetworkManager.gotoLobby);
        s_oNetworkManager.connectToSystem()
    };
    this.onRemoteGameStart = function(v) {
        s_oMenu.clearBotCheck();
        s_bMultiplayer = !0;
        s_bPlayWithBot = !1;
        s_oMenu.unload();
        s_oMain.gotoGameMulti(v)
    };
    this._onMatchmakingConnected = function() {
        s_oMenu._checkMatchWithBot()
    };
    this._checkMatchWithBot = function() {
        var v = randomFloatBetween(18E3, 26E3);
        w = setTimeout(function() {
            s_bPlayWithBot = s_bMultiplayer = !0;
            g_oCTLMultiplayer.closeAllDialog();
            s_oNetworkManager.disconnect();
            s_oNetworkManager.generateRandomName();
            s_oMenu.unload();
            s_oMain.gotoGameWithBot()
        }, v)
    };
    this.clearBotCheck = function() {
        clearTimeout(w)
    };
    s_oMenu = this;
    this._init()
}
var s_oMenu = null;

function CSelectPlayers() {
    var a, d, b, e, c, f, g, h, l, k, m, p, n, r, z, w = null,
        v = null,
        B, u;
    this._init = function() {
        var x = createBitmap(s_oSpriteLibrary.getSprite("bg_select_players"));
        s_oStage.addChild(x);
        x = new createjs.Container;
        x.x = CANVAS_WIDTH / 2;
        x.y = CANVAS_HEIGHT - 750;
        s_oStage.addChild(x);
        var q = 1E3,
            t = 150;
        new CTLText(x, -(q / 2), -170 - t / 2, q, t, 50, "center", "#fff", PRIMARY_FONT, 1, 0, 0, TEXT_SELECT_PLAYERS, !0, !0, !0, !1);
        l = [];
        q = s_oSpriteLibrary.getSprite("but_p2");
        m = new CToggle(-350, 0, q, !1, x);
        m.addEventListener(ON_MOUSE_UP,
            this.setNumPlayers, this, 2);
        l.push(m);
        q = s_oSpriteLibrary.getSprite("but_p3");
        p = new CToggle(0, 0, q, !1, x);
        p.addEventListener(ON_MOUSE_UP, this.setNumPlayers, this, 3);
        l.push(p);
        q = s_oSpriteLibrary.getSprite("but_p4");
        n = new CToggle(350, 0, q, !1, x);
        n.addEventListener(ON_MOUSE_UP, this.setNumPlayers, this, 4);
        l.push(n);
        this.setNumPlayers(s_iNumPlayersSingleMode);
        x = new createjs.Container;
        x.x = CANVAS_WIDTH / 2;
        x.y = CANVAS_HEIGHT - 350;
        s_oStage.addChild(x);
        q = 1E3;
        t = 150;
        new CTLText(x, -(q / 2), -170 - t / 2, q, t, 50, "center", "#fff",
            PRIMARY_FONT, 1, 0, 0, TEXT_SELECT_DIFFICULTY, !0, !0, !0, !1);
        k = [];
        q = s_oSpriteLibrary.getSprite("but_easy");
        q = new CToggle(-350, 0, q, !1, x);
        q.addEventListener(ON_MOUSE_UP, this.setDifficulty, this, MODE_EASY);
        k.push(q);
        q = s_oSpriteLibrary.getSprite("but_medium");
        q = new CToggle(0, 0, q, !1, x);
        q.addEventListener(ON_MOUSE_UP, this.setDifficulty, this, MODE_MEDIUM);
        k.push(q);
        q = s_oSpriteLibrary.getSprite("but_hard");
        x = new CToggle(350, 0, q, !1, x);
        x.addEventListener(ON_MOUSE_UP, this.setDifficulty, this, MODE_HARD);
        k.push(x);
        this.setDifficulty(s_iDifficulty);
        q = s_oSpriteLibrary.getSprite("but_next");
        b = CANVAS_WIDTH - q.height / 2 - 10;
        e = CANVAS_HEIGHT - q.height / 2 - 10;
        r = new CGfxButton(b, e, q, s_oStage);
        r.addEventListener(ON_MOUSE_UP, this._onButNext, this);
        q = s_oSpriteLibrary.getSprite("but_exit");
        a = CANVAS_WIDTH - q.height / 2 - 10;
        d = q.height / 2 + 10;
        u = new CGfxButton(a, d, q, s_oStage);
        u.addEventListener(ON_MOUSE_UP, this._onExit, this);
        g = CANVAS_WIDTH - q.width / 2 - 100;
        h = q.height / 2 + 10;
        if (!1 === DISABLE_SOUND_MOBILE || !1 === s_bMobile) q = s_oSpriteLibrary.getSprite("audio_icon"), B = new CToggle(g,
            h, q, s_bAudioActive, s_oStage), B.addEventListener(ON_MOUSE_UP, this._onAudioToggle, this);
        x = window.document;
        q = x.documentElement;
        w = q.requestFullscreen || q.mozRequestFullScreen || q.webkitRequestFullScreen || q.msRequestFullscreen;
        v = x.exitFullscreen || x.mozCancelFullScreen || x.webkitExitFullscreen || x.msExitFullscreen;
        !1 === ENABLE_FULLSCREEN && (w = !1);
        w && screenfull.isEnabled && (q = s_oSpriteLibrary.getSprite("but_fullscreen"), c = q.width / 4 + 10, f = q.height / 2 + 10, z = new CToggle(c, f, q, s_bFullscreen, s_oStage), z.addEventListener(ON_MOUSE_UP,
            this._onFullscreen, this));
        this.refreshButtonPos()
    };
    this._onButP2 = function() {
        NUM_PLAYERS = 2;
        this.unload();
        $(s_oMain).trigger("select_players", 2);
        s_oMain.gotoGame()
    };
    this._onButP3 = function() {
        NUM_PLAYERS = 3;
        this.unload();
        $(s_oMain).trigger("select_players", 3);
        s_oMain.gotoGame()
    };
    this._onButP4 = function() {
        NUM_PLAYERS = 4;
        this.unload();
        $(s_oMain).trigger("select_players", 4);
        s_oMain.gotoGame()
    };
    this.setNumPlayers = function(x) {
        s_iNumPlayersSingleMode = x;
        for (var q = 0; q < l.length; q++) l[q].setActive(!1);
        x -= 2;
        console.log(x);
        l[x].setActive(!0)
    };
    this.setDifficulty = function(x) {
        s_iDifficulty = x;
        for (var q = 0; q < k.length; q++) k[q].setActive(!1);
        k[x].setActive(!0)
    };
    this._onButNext = function() {
        NUM_PLAYERS = s_iNumPlayersSingleMode;
        this.unload();
        $(s_oMain).trigger("select_players", s_iNumPlayersSingleMode);
        s_oMain.gotoGame()
    };
    this.unload = function() {
        u.unload();
        if (!1 === DISABLE_SOUND_MOBILE || !1 === s_bMobile) B.unload(), B = null;
        w && screenfull.isEnabled && z.unload();
        m.unload();
        p.unload();
        n.unload();
        for (var x = 0; x < k.length; x++) k[x].unload();
        r.unload();
        s_oStage.removeAllChildren();
        s_oSelectPlayers = null
    };
    this.refreshButtonPos = function() {
        u.setPosition(a - s_iOffsetX, s_iOffsetY + d);
        !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || B.setPosition(g - s_iOffsetX, s_iOffsetY + h);
        w && screenfull.isEnabled && z.setPosition(c + s_iOffsetX, f + s_iOffsetY);
        r.setPosition(b - s_iOffsetX, e - s_iOffsetY)
    };
    this.resetFullscreenBut = function() {
        w && screenfull.isEnabled && z.setActive(s_bFullscreen)
    };
    this._onFullscreen = function() {
        s_bFullscreen ? v.call(window.document) : w.call(window.document.documentElement);
        sizeHandler()
    };
    this._onExit = function() {
        this.unload();
        s_oMain.gotoMenu()
    };
    this._onAudioToggle = function() {
        Howler.mute(s_bAudioActive);
        s_bAudioActive = !s_bAudioActive
    };
    s_oSelectPlayers = this;
    this._init()
}
var s_oSelectPlayers = null;

function CCard(a, d, b, e, c, f, g, h) {
    var l, k, m, p, n, r, z, w, v, B, u, x, q;
    this._init = function(y, D, C, L, G, K, N, R) {
        x = C;
        p = G;
        n = K;
        m = L;
        this.setEffect(L);
        l = !1;
        q = N;
        k = 0 === n || 2 === n ? "red" : "black";
        z = 0;
        R && (z = R);
        u = new createjs.Container;
        u.x = y;
        u.y = D;
        u.rotation = z;
        x.addChild(u);
        y = {
            images: [s_oSpriteLibrary.getSprite("cards")],
            frames: {
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                regX: CARD_WIDTH / 2,
                regY: CARD_HEIGHT / 2
            },
            animations: {
                card_0_0: [0],
                card_0_1: [1],
                card_0_2: [2],
                card_0_3: [3],
                card_0_4: [4],
                card_0_5: [5],
                card_0_6: [6],
                card_0_7: [7],
                card_0_8: [8],
                card_0_9: [9],
                card_0_10: [10],
                card_0_11: [11],
                card_0_12: [12],
                card_1_0: [13],
                card_1_1: [14],
                card_1_2: [15],
                card_1_3: [16],
                card_1_4: [17],
                card_1_5: [18],
                card_1_6: [19],
                card_1_7: [20],
                card_1_8: [21],
                card_1_9: [22],
                card_1_10: [23],
                card_1_11: [24],
                card_1_12: [25],
                card_2_0: [26],
                card_2_1: [27],
                card_2_2: [28],
                card_2_3: [29],
                card_2_4: [30],
                card_2_5: [31],
                card_2_6: [32],
                card_2_7: [33],
                card_2_8: [34],
                card_2_9: [35],
                card_2_10: [36],
                card_2_11: [37],
                card_2_12: [38],
                card_3_0: [39],
                card_3_1: [40],
                card_3_2: [41],
                card_3_3: [42],
                card_3_4: [43],
                card_3_5: [44],
                card_3_6: [45],
                card_3_7: [46],
                card_3_8: [47],
                card_3_9: [48],
                card_3_10: [49],
                card_3_11: [50],
                card_3_12: [51],
                color: [52],
                draw_four: [53],
                back: [54],
                tutorial: {
                    frames: [20, 5, 47, 31],
                    speed: .1
                },
                draw2tutorial: {
                    frames: [12, 25, 38, 51],
                    speed: .1
                },
                stopTurnTutorial: {
                    frames: [10, 23, 36, 49],
                    speed: .1
                },
                changeClockWiseTutorial: {
                    frames: [11, 24, 37, 50],
                    speed: .1
                }
            }
        };
        y = new createjs.SpriteSheet(y);
        B = createSprite(y, "back", CARD_WIDTH / 2, CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT);
        B.stop();
        u.addChild(B);
        B.on("mousedown", this._mouseDown);
        w = [];
        v = []
    };
    this.getCardSprite = function() {
        return B
    };
    this.setEffect = function(y) {
        switch (y) {
            case 52:
                r = EFFECT_SELECT_COLOR;
                break;
            case 53:
                r = EFFECT_DRAW_FOUR;
                break;
            default:
                switch (p) {
                    case 10:
                        r = EFFECT_STOP;
                        break;
                    case 11:
                        r = EFFECT_INVERT_TURN;
                        break;
                    case 12:
                        r = EFFECT_DRAW_TWO_COLORED;
                        break;
                    default:
                        r = y === FOTOGRAM_COLOR ? EFFECT_SELECT_COLOR : y === FOTOGRAM_DRAW_FOUR ? EFFECT_DRAW_FOUR : EFFECT_NORMAL_CARD
                }
        }
    };
    this.setAnimTutorial = function(y) {
        B.gotoAndPlay(y)
    };
    this.unload = function() {
        B.off("mousedown", this._mouseDown);
        x.removeChild(u)
    };
    this.unloadEvent = function() {
        B.off("mousedown", this._mouseDown)
    };
    this.saveInfo = function() {
        return {
            szFotogram: m,
            iRank: p,
            iSuit: n,
            bValue: !0
        }
    };
    this.instantShow = function() {
        B.gotoAndStop(m)
    };
    this.setValue = function() {
        B.gotoAndStop(m);
        playSound("card", 1, !1);
        createjs.Tween.get(u).to({
            scaleX: 1
        }, 200)
    };
    this.setActive = function(y) {
        y ? u.addChild(void 0) : u.removeChild(void 0)
    };
    this.setVisible = function(y) {
        u.visible = !0 === y ? !0 : !1
    };
    this.onSetTurned = function() {
        l = !0
    };
    this.offSetTurned = function() {
        l = !1
    };
    this.moveCard = function(y,
        D, C, L, G) {
        var K = this;
        createjs.Tween.get(u).wait(G).to({
            x: y,
            y: D,
            rotation: C
        }, L, createjs.Ease.linear).call(function() {
            s_oGame.playedCard(K)
        })
    };
    this.moveCardFirstHand = function(y, D, C, L, G) {
        var K = this;
        createjs.Tween.get(u).wait(G).to({
            x: y,
            y: D,
            rotation: C
        }, L, createjs.Ease.cubicOut).call(function() {
            playSound("card_dealing", 1, !1);
            s_oGame.onCardDealed(K)
        })
    };
    this.moveFirstLastCard = function(y, D, C, L) {
        var G = this;
        createjs.Tween.get(u).wait(L).to({
            x: y,
            y: D
        }, C, createjs.Ease.linear).call(function() {
            s_oGame.onFirstLastCardDealed(G)
        })
    };
    this.dispose = function(y, D, C, L, G) {
        return new Promise(function(K, N) {
            createjs.Tween.get(u).wait(G).to({
                x: y,
                y: D,
                rotation: C
            }, L, createjs.Ease.linear).call(function() {
                K()
            })
        })
    };
    this.setOnTop = function() {
        x.addChildAt(u, x.numChildren)
    };
    this.stackAndDeactive = function(y, D, C) {
        createjs.Tween.get(u).to({
            x: y,
            y: D
        }, C, createjs.Ease.cubicOut)
    };
    this._mouseDown = function(y) {
        !1 !== l && s_oGame.playCard(t, y)
    };
    this.showCard = function(y, D) {
        var C = this;
        createjs.Tween.get(u).wait(y).to({
            scaleX: .1
        }, 200).call(function() {
            C.setValue(D)
        }).call(function() {})
    };
    this.showCardNoInput = function(y, D) {
        var C = this;
        createjs.Tween.get(u).wait(y).to({
            scaleX: .1
        }, 200).call(function() {
            C.setValue(D)
        }).call(function() {
            l = !1
        })
    };
    this.hideCard = function() {
        var y = this;
        createjs.Tween.get(u).to({
            scaleX: .1
        }, 200).call(function() {
            y.setBack()
        })
    };
    this.jumpAnim = function() {
        var y = 1E3 * Math.random(),
            D = 1E3 * Math.random();
        createjs.Tween.get(u, {
            loop: !0
        }).wait(y).to({
            y: d - 20
        }, 200, createjs.Ease.cubicOut).to({
            y: d
        }, 200, createjs.Ease.cubicIn).wait(D)
    };
    this.stopAllAnim = function() {
        u.y = d;
        createjs.Tween.removeTweens(u)
    };
    this.setPos = function(y, D) {
        u.x = y;
        u.y = D
    };
    this.setBack = function() {
        l = !1;
        B.gotoAndStop("back");
        var y = this;
        createjs.Tween.get(u).to({
            scaleX: 1
        }, 200).call(function() {
            y.cardHidden()
        })
    };
    this.cardHidden = function() {
        w[ON_CARD_HIDE] && w[ON_CARD_HIDE].call(v[ON_CARD_HIDE], this)
    };
    this.getEffect = function() {
        return r
    };
    this.getRank = function() {
        return p
    };
    this.getSuit = function() {
        return n
    };
    this.getColor = function() {
        return k
    };
    this.getFotogram = function() {
        return m
    };
    this.getPos = function() {
        return {
            x: u.x,
            y: u.y
        }
    };
    this.getSprite = function() {
        return u
    };
    this.getLogicRect = function() {
        return new createjs.Rectangle(u.x - CARD_WIDTH / 2, u.y - CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT)
    };
    this.getTurned = function() {
        return l
    };
    this.getGlobalToLocal = function(y, D) {
        return B.globalToLocal(y / s_oStage.scaleX, D / s_oStage.scaleY)
    };
    this.getUniqueID = function() {
        return q
    };
    this.getRot = function() {
        return u.rotation
    };
    var t = this;
    this._init(a, d, b, e, c, f, g, h)
}

function CDeckDisplayer(a, d, b, e) {
    var c, f, g, h, l, k, m, p;
    this._init = function() {
        p = 0;
        l = b;
        c = [];
        f = new createjs.Container;
        f.x = a;
        f.y = d;
        f.on("mousedown", this.onDraw, this);
        l.addChild(f);
        if (e) {
            h = new createjs.Container;
            h.x = a;
            h.y = d;
            h.visible = !1;
            l.addChild(h);
            var n = s_oSpriteLibrary.getSprite("finger"),
                r = n.width / 5,
                z = n.height / 2;
            n = new createjs.SpriteSheet({
                images: [n],
                frames: {
                    width: r,
                    height: z,
                    regX: r / 2,
                    regY: z / 2
                },
                animations: {
                    idle: {
                        frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
                        speed: .9
                    }
                }
            });
            k = createSprite(n, "idle", r / 2, z / 2, r, z);
            k.scaleX =
                .5;
            k.scaleY = .5;
            k.x = -100;
            k.y = -100;
            h.addChild(k)
        }
        g = !1
    };
    this.initializeDeck = function() {
        for (var n, r, z = 0; 4 > z; z++)
            for (var w = 0; 10 > w; w++) n = w, r = 13 * z + n, c.push(new CCard(0, 0, f, r, n, z, p++, 0));
        for (z = 0; 4 > z; z++)
            for (w = 0; 9 > w; w++) n = w + 1, r = 13 * z + n, c.push(new CCard(0, 0, f, r, n, z, p++, 0));
        for (z = 0; 4 > z; z++)
            for (w = 0; 2 > w; w++) c.push(new CCard(0, 0, f, 13 * z + 10, 10, z, p++, 0)), c.push(new CCard(0, 0, f, 13 * z + 11, 11, z, p++, 0)), c.push(new CCard(0, 0, f, 13 * z + 12, 12, z, p++, 0));
        for (z = 0; 4 > z; z++) c.push(new CCard(0, 0, f, FOTOGRAM_COLOR, 13, 4, p++, 0)), c.push(new CCard(0,
            0, f, FOTOGRAM_DRAW_FOUR, 14, 4, p++, 0))
    };
    this.initializeFromData = function(n) {
        for (var r, z, w = 0; w < n.length; w++) {
            switch (n[w]) {
                case FOTOGRAM_COLOR:
                    r = 13;
                    z = 4;
                    break;
                case FOTOGRAM_DRAW_FOUR:
                    r = 14;
                    z = 4;
                    break;
                default:
                    r = n[w] % 13, z = Math.floor(n[w] / 13)
            }
            c.push(new CCard(0, 0, f, n[w], r, z, p++))
        }
    };
    this.shuffle = function() {
        var n;
        for (n = c.length; n; n--) {
            var r = Math.floor(Math.random() * n);
            var z = c[n - 1];
            c[n - 1] = c[r];
            c[r] = z
        }
    };
    this.clearCards = function() {
        for (var n = 0; n < c.length; n++) c[n].unload();
        c = []
    };
    this.moveContainer = function(n, r, z, w) {
        createjs.Tween.get(f).wait(w).to({
            x: n,
            y: r
        }, z, createjs.Ease.linear)
    };
    this.takeFirstLastCard = function() {
        return c.pop()
    };
    this.takeLastCard = function() {
        return c.pop()
    };
    this.getLastCard = function() {
        return c[c.length - 1]
    };
    this.getCardByIndex = function(n) {
        return c[n]
    };
    this.removeCardByIndex = function(n) {
        return c.splice(n, 1)
    };
    this.pushCard = function(n) {
        c.push(n)
    };
    this.getContainer = function() {
        return f
    };
    this.getLength = function() {
        return c.length
    };
    this.onDraw = function() {
        if (!1 === g) s_oGame.onDraw()
    };
    this.disableInputUsedCards = function() {
        c[c.length - 1].offSetTurned()
    };
    this.disableInputDraw = function() {
        g = !0
    };
    this.enableInputDraw = function() {
        g = !1
    };
    this.getIndexChild = function() {
        return s_oStage.getChildIndex(f)
    };
    this.setChildDepth = function(n) {
        s_oStage.addChildAt(f, n)
    };
    this.getGlobalPosition = function() {
        return {
            x: f.x,
            y: f.y
        }
    };
    this.setOnTop = function() {
        l.addChildAt(f, l.numChildren)
    };
    this.setHelp = function() {
        l.setChildIndex(h, l.numChildren - 1);
        this.setPointer(!0);
        m = setTimeout(function() {
            h.visible = !0
        }, 5E3)
    };
    this.hideHelp = function() {
        clearTimeout(m);
        h.visible = !1;
        this.setPointer(!1)
    };
    this.setPointer = function(n) {
        f.cursor = n ? "pointer" : "default"
    };
    this.addNewCardUnderTheDeck = function(n) {
        for (var r = 0; r < n.length; r++) c.push(n[r])
    };
    this.removeAllCardUnderTheDeck = function() {
        for (var n = [], r = 0; r < c.length - 1; r++) c[r].unload(), n.push(c.shift()), r--;
        return n
    };
    this._init()
}

function CHandDisplayer(a, d, b, e, c, f, g, h) {
    var l, k, m, p, n, r, z, w, v, B, u, x, q;
    this.init = function() {
        l = !1;
        x = g;
        u = 0;
        q = c;
        n = [];
        r = new createjs.Container;
        B = f;
        B.addChild(r);
        z = new CPlayerInfo(b, e, B, g);
        w = new CInfoLabel(b, e, B);
        w.setVisible(!1);
        var t = {
            images: [s_oSpriteLibrary.getSprite("cloud_uno")],
            frames: {
                width: 261,
                height: 194,
                regX: 130.5,
                regY: 97
            },
            animations: {
                cloud1: [0],
                cloud2: [1]
            }
        };
        t = new createjs.SpriteSheet(t);
        v = new createjs.Sprite(t, "cloud1");
        v.alpha = 0;
        v.scaleX = .1;
        v.scaleY = .1;
        this.setPosition(a, d, b, e, h)
    };
    this.setPosition =
        function(t, y, D, C, L) {
            k = t;
            m = y;
            r.x = D;
            r.y = C;
            p = L;
            w.setPosition(r.x, r.y, p);
            switch (p) {
                case BOTTOM:
                    var G = r.x;
                    var K = r.y - 140;
                    break;
                case TOP:
                    k = -t;
                    G = r.x;
                    K = r.y + 140;
                    break;
                case LEFT:
                    G = r.x + 140;
                    K = r.y;
                    w.setPosition(r.x + 20, r.y, p);
                    break;
                case RIGHT:
                    m = -y, G = r.x - 140, K = r.y, w.setPosition(r.x - 20, r.y, p)
            }
            z.setPosition(G, K, p)
        };
    this.clearCards = function() {
        for (var t = 0; t < n.length; t++) n[t].unload();
        n = []
    };
    this.getGlobalPosition = function() {
        for (var t = 0, y = 0, D = 0; D < n.length; D++) 0 !== k ? t += CARD_WIDTH / 2 : y += CARD_HEIGHT / 2;
        return {
            x: r.x + t,
            y: r.y +
                y
        }
    };
    this.getContainerPos = function() {
        return {
            x: r.x,
            y: r.y
        }
    };
    this.getCardPositionByIndex = function(t) {
        t = n[t].getPos();
        return {
            x: t.x,
            y: t.y
        }
    };
    this.searchIndexCard = function(t) {
        for (var y = 0; y < n.length; y++)
            if (t === n[y]) return y
    };
    this.removeCardByIndex = function(t) {
        return n.splice(t, 1)
    };
    this.getPosNewCard = function() {
        var t = this.getDynamicOffset(k),
            y = this.getDynamicOffset(m);
        return {
            x: n.length * t,
            y: n.length * y
        }
    };
    this.pushCard = function(t) {
        n.push(t);
        if (0 === m && r.y > CANVAS_HEIGHT / 2) n[n.length - 1].getCardSprite().on("mouseover",
            this.onMouseOver)
    };
    this.getContainer = function() {
        return r
    };
    this.getLastCard = function() {
        return n[n.length - 1]
    };
    this.getLength = function() {
        return n.length
    };
    this.centerContainer = function() {
        var t = r.getBounds();
        var y = -(t.width / 2) + CARD_WIDTH / 2;
        p === TOP && (y = t.width / 2 - CARD_WIDTH / 2);
        var D = -(t.height / 2) + CARD_WIDTH / 2;
        p === RIGHT && (D = t.height / 2 - CARD_WIDTH / 2);
        0 !== k ? createjs.Tween.get(r).to({
            x: CANVAS_WIDTH / 2 + y
        }, 300, createjs.Ease.linear) : createjs.Tween.get(r).to({
            y: CANVAS_HEIGHT / 2 + D - 40
        }, 300, createjs.Ease.linear)
    };
    this.setOnTop =
        function() {
            B.addChildAt(r, B.numChildren)
        };
    this.setChildDepth = function(t) {
        t > r.s_oStage.numChild - 1 && (t = r.s_oStage.numChild - 1);
        s_oStage.addChildAt(t)
    };
    this.getContainerInfo = function() {
        return r.getBounds()
    };
    this.getCardByIndex = function(t) {
        return n[t]
    };
    this.organizeHand = function(t) {
        var y = this;
        if (0 !== k)
            for (t = 0; t < n.length; t++) {
                var D = this.getDynamicOffset(k);
                D *= t;
                createjs.Tween.get(n[t].getSprite()).to({
                    x: D
                }, 300, createjs.Ease.linear).call(y.centerContainer)
            } else
                for (t = 0; t < n.length; t++) D = this.getDynamicOffset(m),
                    D *= t, createjs.Tween.get(n[t].getSprite()).to({
                        y: D
                    }, 300, createjs.Ease.linear).call(function() {
                        y.centerContainer()
                    })
    };
    this.getDynamicOffset = function(t) {
        var y = t;
        6 < n.length && (y = linearFunction(n.length, 7, 20, t, .55 * t));
        return y
    };
    this.setOnTurn = function() {
        z.highlight()
    };
    this.setOffTurn = function() {
        z.disable()
    };
    this.checkUno = function() {
        1 === n.length && (this.setOnTop(), 0 !== k ? r.y < CANVAS_HEIGHT / 2 ? (v.gotoAndStop("cloud2"), v.x = CANVAS_WIDTH / 2 - 270, v.y = CANVAS_HEIGHT / 2 - 300) : (v.gotoAndStop("cloud1"), v.x = CANVAS_WIDTH / 2 +
            300, v.y = CANVAS_HEIGHT / 2 + 100) : r.x < CANVAS_WIDTH / 2 ? (v.gotoAndStop("cloud1"), v.x = CANVAS_WIDTH / 2 - 350, v.y = CANVAS_HEIGHT / 2 - 30) : (v.gotoAndStop("cloud2"), v.x = CANVAS_WIDTH / 2 + 350, v.y = CANVAS_HEIGHT / 2 - 200), s_oStage.addChild(v), (new createjs.Tween.get(v)).to({
            alpha: 1,
            scaleX: 1,
            scaleY: 1
        }, 300, createjs.Ease.bounceOut).wait(1500).to({
            scaleX: .1,
            scaleY: .1
        }, 300, createjs.Ease.cubicIn).to({
            alpha: 0
        }, 20).call(function() {
            s_oStage.removeChild(v)
        }))
    };
    this.onMouseOver = function(t) {
        s_bMobile || (t.target.cursor = "pointer")
    };
    this.showAllCards =
        function() {
            for (var t = 0; t < n.length; t++) n[t].showCard()
        };
    this.changeName = function(t) {
        x = t;
        z.setName(t)
    };
    this.refreshScore = function() {
        z.setScore(u);
        w.setVisible(!1)
    };
    this.getCardByUniqueID = function(t) {
        for (var y = 0; y < n.length; y++)
            if (n[y].getUniqueID() === t) return n[y]
    };
    this.getPlayerID = function() {
        return q
    };
    this.getName = function() {
        return x
    };
    this.getSide = function() {
        return p
    };
    this.getScore = function() {
        return u
    };
    this.setScore = function(t) {
        u = t
    };
    this.showHandScore = function(t) {
        w.setVisible(!0);
        w.setTextScore(t);
        w.setOnTop()
    };
    this.hideMsgBox = function() {
        w.setVisible(!1);
        w.setTextScore("")
    };
    this.calculateHandScore = function() {
        for (var t = 0, y = 0; y < n.length; y++) {
            var D = n[y].getRank();
            t += CARD_SCORE[D]
        }
        return t
    };
    this.getAllCards = function() {
        return n
    };
    this.stopAllAnim = function() {
        for (var t = 0; t < n.length; t++) n[t].stopAllAnim()
    };
    this.dispose = function(t, y) {
        var D = this;
        l = !0;
        for (var C = n.length, L = 0; L < n.length; L++) n[L].dispose(t, y, 0, 400, 0).then(function() {
            C--;
            0 === C && D.clearCards()
        });
        this.showHandScore(TEXT_PLAYER_QUIT);
        w.stopAnim()
    };
    this.isDisposed = function() {
        return l
    };
    this.init()
}

function CGameBase(a) {
    this._iCounterDraw;
    this._oInterface;
    this._iGameState;
    this._oParent;
    this._oDeck;
    this._aPlayersHand;
    this._oUsedCards;
    this._oTurnManager;
    this._iCurrentColor;
    this._bUNO;
    this._bEndGame;
    this._oAnimation;
    this._iCurPlayer;
    this._iNextPlayer;
    this._oFinger;
    this._oFade;
    this._oDecksContainer;
    this._oHandsContainer;
    this._oCardsContainer;
    this._oAIManager;
    this._oUnoController;
    this._oSummaryPanel;
    this._bPokiStart;
    this._init()
}
CGameBase.prototype._init = function() {
    this._bEndGame = this._bUNO = this._bPokiStart = !1;
    this._iCounterDraw = 0;
    this._oTurnManager = new CTurnManager;
    this._oAnimation = new CAnimation;
    var a = createBitmap(s_oSpriteLibrary.getSprite("bg_game"));
    s_oStage.addChild(a);
    this._oUnoController = new CUnoController;
    this._oInterface = new CInterface;
    this._oCardsContainer = new createjs.Container;
    this._oHandsContainer = new createjs.Container;
    this._oPanelContainer = new createjs.Container;
    this._oDecksContainer = new createjs.Container;
    a = [];
    a[0] = TEXT_PLAYER_1;
    a[1] = TEXT_PLAYER_2;
    a[2] = TEXT_PLAYER_3;
    a[3] = TEXT_PLAYER_4;
    this._aPlayersHand = [];
    for (var d = 0; d < NUM_PLAYERS; d++) {
        var b = 0,
            e = 0;
        HAND_POS["num_player_" + NUM_PLAYERS][d].x === CANVAS_WIDTH / 2 ? b = CARD_WIDTH / 2 : e = CARD_HEIGHT / 4;
        this._aPlayersHand[d] = new CHandDisplayer(b, e, HAND_POS["num_player_" + NUM_PLAYERS][d].x, HAND_POS["num_player_" + NUM_PLAYERS][d].y, d, this._oHandsContainer, a[d], HAND_POS["num_player_" + NUM_PLAYERS][d].side)
    }
    this._oCardsContainer.addChild(this._oDecksContainer);
    this._oCardsContainer.addChild(this._oHandsContainer);
    s_oStage.addChild(this._oCardsContainer);
    s_oStage.addChild(this._oPanelContainer);
    this._oSummaryPanel = new CSummaryPanel(this._oPanelContainer);
    this._oSummaryPanel.addEventListener(ON_CHECK, this._onCheck, this);
    this._oMsgBox = new CMsgBox(this._oPanelContainer);
    this._oDeck = new CDeckDisplayer(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, this._oDecksContainer, !0);
    this._oUsedCards = new CDeckDisplayer(CANVAS_WIDTH / 2 + CARD_WIDTH, CANVAS_HEIGHT / 2, this._oDecksContainer, !1);
    this._oUsedCards.disableInputDraw();
    this.setOffTurn();
    this._oAIManager = new CAIManager;
    this.changeState(GAME_STATE_DEALING);
    setVolume("soundtrack", SOUNDTRACK_VOLUME_IN_GAME)
};
CGameBase.prototype.reset = function() {
    this.changeState(GAME_STATE_DEALING);
    this._iCounterDraw = 0;
    this._oTurnManager.setFirstPlayerToBegin();
    this._oTurnManager.resetClockWise();
    this._oDeck.clearCards();
    this._oUsedCards.clearCards();
    this._oUsedCards.disableInputDraw();
    for (var a = 0; a < this._aPlayersHand.length; a++) this._aPlayersHand[a].clearCards(), this._aPlayersHand[a].refreshScore();
    this._oSummaryPanel.reset();
    this.setOffTurn()
};
CGameBase.prototype.getFirstHand = function() {
    var a = this._oDeck.takeLastCard(),
        d = this._oTurnManager.getTurn(),
        b = this._aPlayersHand[d].getContainerPos(),
        e = this._aPlayersHand[d].getPosNewCard(),
        c = this._oDeck.getGlobalPosition();
    a.setOnTop();
    this._oCardsContainer.addChildAt(this._oDecksContainer, this._oCardsContainer.numChildren);
    this._oDeck.setOnTop();
    d = this._getCardRotation(d);
    a.moveCardFirstHand(b.x + e.x - c.x, b.y + e.y - c.y, d, 250)
};
CGameBase.prototype.onCardDealed = function(a) {
    var d = this._oTurnManager.getTurn(),
        b = this._getCardRotation(d);
    this._aPlayersHand[d].pushCard(new CCard(this._aPlayersHand[d].getPosNewCard().x, this._aPlayersHand[d].getPosNewCard().y, this._aPlayersHand[d].getContainer(), a.getFotogram(), a.getRank(), a.getSuit(), a.getUniqueID(), b));
    a.unload();
    a = this._aPlayersHand[d].getLastCard();
    this._aPlayersHand[d].centerContainer();
    this.canCardBeShown(d) && a.showCard();
    this._oTurnManager.nextTurn();
    this.matchCanStart() ?
        (this._oCardsContainer.addChildAt(this._oDecksContainer, this._oCardsContainer), this._oDeck.setOnTop(), a = this._oDeck.takeFirstLastCard(), a.moveFirstLastCard(CARD_WIDTH, 0, 600)) : this.getFirstHand()
};
CGameBase.prototype.onFirstLastCardDealed = function(a) {
    this._oUsedCards.pushCard(new CCard(0, 0, this._oUsedCards.getContainer(), a.getFotogram(), a.getRank(), a.getSuit(), a.getUniqueID(), 0));
    a.unload();
    this._oUsedCards.getLastCard().showCardNoInput();
    this._oDeck.moveContainer(CANVAS_WIDTH / 2 - CARD_WIDTH / 2, CANVAS_HEIGHT / 2, 400);
    this._oUsedCards.moveContainer(CANVAS_WIDTH / 2 + CARD_WIDTH / 2, CANVAS_HEIGHT / 2, 400);
    this._iCurrentColor = this._oUsedCards.getLastCard().getSuit();
    this._oInterface.refreshColor(this._iCurrentColor);
    this._iCurPlayer = this._oTurnManager.getTurn();
    this._iNextPlayer = this._oTurnManager.getNextPlayer();
    this._aPlayersHand[this._iCurPlayer].setOnTurn();
    this._oUsedCards.disableInputUsedCards();
    this._onFirstTurnStart()
};
CGameBase.prototype._onFirstTurnStart = function() {
    this.changeState(GAME_STATE_TURN_START);
    this._oTurnManager.prevTurn();
    this._iCurPlayer = this._oTurnManager.getTurn();
    this._iNextPlayer = this._oTurnManager.getNextPlayer();
    this.setOffTurn();
    var a = this._oUsedCards.getLastCard();
    this._checkFirstCardEffect(a.getEffect())
};
CGameBase.prototype.cpuPlayCard = function(a) {
    var d = this._iCurPlayer,
        b = this._aPlayersHand[d].getContainerPos(),
        e = this._oUsedCards.getGlobalPosition();
    this._oCardsContainer.addChildAt(this._oHandsContainer, this._oCardsContainer.numChildren);
    this._aPlayersHand[d].setOnTop();
    a.moveCard(e.x - b.x, e.y - b.y, 0, 400, 1E3);
    this._oDeck.setChildDepth(2);
    this._oUsedCards.setChildDepth(2);
    a.showCard(1E3)
};
CGameBase.prototype.checkUno = function(a) {
    var d = this._oTurnManager.getTurn();
    1 === this._aPlayersHand[d].getLength() && (this._bUNO = !0);
    this._oUnoController.check(a)
};
CGameBase.prototype.setUNO = function(a) {
    this._bUNO = a
};
CGameBase.prototype.applyPenality = function() {
    this._bUNO = !1;
    this.drawCards(this._iCurPlayer, NUM_PENALTY_CARDS, 0, DRAW_TYPE_PENALITY)
};
CGameBase.prototype._checkEffect = function(a) {
    switch (a) {
        case EFFECT_SELECT_COLOR:
            this._applySelectColor();
            break;
        case EFFECT_DRAW_FOUR:
            this._applyDrawFourEffect();
            break;
        case EFFECT_STOP:
            this._applyStopTurn();
            break;
        case EFFECT_INVERT_TURN:
            this._applyInvertTurn();
            break;
        case EFFECT_DRAW_TWO_COLORED:
            this._applyDrawTwoColored();
            break;
        default:
            this._applyNormalCardEffect()
    }
};
CGameBase.prototype.onDraw = function() {
    var a = !0,
        d = 0;
    s_bMultiplayer && !s_bPlayWithBot && (d = s_oNetworkManager.getPlayerOrderID());
    if (0 !== this._oUsedCards.getLength() && this._iCurPlayer === d) {
        for (var b = 0; b < this._aPlayersHand[d].getLength(); b++) {
            var e = this._aPlayersHand[d].getCardByIndex(b);
            this.cardMatchTheWaste(e) && (a = !1)
        }!0 === a && (this.changeState(GAME_STATE_DRAW), this._oDeck.disableInputDraw(), this._oDeck.hideHelp(), this.drawCards(d, 1, 0, DRAW_TYPE_NORMAL))
    }
};
CGameBase.prototype._checkNumberCardsToDraw = function(a, d, b, e) {
    this._iCounterDraw = d;
    switch (e) {
        case DRAW_TYPE_PENALITY:
            this.drawCardsTween(a, d, b, e);
            break;
        case DRAW_TYPE_DRAW2_COLORED:
            s_oCAnimation.drawTwoAnim(a, d, b, e);
            break;
        case DRAW_TYPE_DRAW4:
            s_oCAnimation.drawFourAnim(a, d, b, e);
            break;
        default:
            this.drawCardsTween(a, d, b, e)
    }
};
CGameBase.prototype.drawCardsTween = function(a, d, b, e) {
    this._oCardsContainer.addChildAt(this._oDecksContainer, this._oCardsContainer.numChildren);
    this._oDeck.setOnTop();
    this._aPlayersHand[a].organizeHand();
    var c = this._aPlayersHand[a].getContainerPos(),
        f = this._aPlayersHand[a].getPosNewCard(),
        g = this._oDeck.getGlobalPosition(),
        h = this,
        l = this._oDeck.takeLastCard();
    l.setOnTop();
    var k = c.x + f.x - g.x;
    c = c.y + f.y - g.y;
    var m = this._getCardRotation(a);
    createjs.Tween.get(l.getSprite()).wait(b).to({
            x: k,
            y: c,
            rotation: m
        },
        400, createjs.Ease.cubicOut).call(function() {
        h._aPlayersHand[a].pushCard(new CCard(h._aPlayersHand[a].getPosNewCard().x, h._aPlayersHand[a].getPosNewCard().y, h._aPlayersHand[a].getContainer(), l.getFotogram(), l.getRank(), l.getSuit(), l.getUniqueID(), m));
        l.unload();
        var p = h._aPlayersHand[a].getLastCard();
        h.canCardBeShown(a) ? p.showCard() : playSound("card", 1, !1);
        h._aPlayersHand[a].centerContainer();
        h.checkForMoreDraws(a, d, b, e)
    })
};
CGameBase.prototype.checkForMoreDraws = function(a, d, b, e) {
    0 === this._oDeck.getLength() ? this.shuffleCards(a, d, b, e) : (this._iCounterDraw--, 0 < this._iCounterDraw ? this.drawCardsTween(a, d, b, e) : this._onAllCardsDrawCompleted(a, e))
};
CGameBase.prototype._checkEffectAfterDrawCompleted = function(a, d) {
    switch (d) {
        case DRAW_TYPE_PENALITY:
            this.applyEffectOnCard(this._oUsedCards.getLastCard().getEffect());
            break;
        case DRAW_TYPE_DRAW2_COLORED:
            this._oTurnManager.nextTurn();
            this._notifyChangeTurn();
            break;
        case DRAW_TYPE_DRAW4:
            this._oTurnManager.nextTurn();
            this._notifyChangeTurn();
            break;
        default:
            this._checkIfCanStillPlayTheTurn(a)
    }
};
CGameBase.prototype.onInputPlayer = function(a) {
    for (var d = 0; d < this._aPlayersHand[a].getLength(); d++) this._aPlayersHand[a].getCardByIndex(d).onSetTurned()
};
CGameBase.prototype.offInputPlayer = function(a) {
    for (var d = 0; d < this._aPlayersHand[a].getLength(); d++) this._aPlayersHand[a].getCardByIndex(d).offSetTurned()
};
CGameBase.prototype.setOffTurn = function() {
    for (var a = 0; a < NUM_PLAYERS; a++) this._aPlayersHand[a].setOffTurn(a), this.offInputPlayer(a)
};
CGameBase.prototype.prevTurn = function() {
    this._oTurnManager.prevTurn()
};
CGameBase.prototype.getPlayerTurn = function() {
    return this._iCurPlayer
};
CGameBase.prototype.getbUNO = function() {
    return this._bUNO
};
CGameBase.prototype.cardCanBePlayed = function(a, d) {
    if (a.getFotogram() === FOTOGRAM_DRAW_FOUR) {
        var b = !1;
        for (var e = 0; e < this._aPlayersHand[d].getLength(); e++) {
            var c = this._aPlayersHand[d].getCardByIndex(e);
            if (c.getFotogram() !== FOTOGRAM_DRAW_FOUR && (c.getRank() === this._oUsedCards.getLastCard().getRank() || c.getSuit() === this._iCurrentColor || c.getFotogram() === FOTOGRAM_COLOR)) {
                b = !0;
                break
            }
        }
        b = !b
    } else b = a.getFotogram() === FOTOGRAM_COLOR ? !0 : this.cardMatchTheWaste(a);
    return b
};
CGameBase.prototype.cardMatchTheWaste = function(a) {
    var d = !1;
    if (a.getRank() === this._oUsedCards.getLastCard().getRank() || a.getSuit() === this._iCurrentColor || a.getFotogram() === FOTOGRAM_COLOR || a.getFotogram() === FOTOGRAM_DRAW_FOUR) d = !0;
    return d
};
CGameBase.prototype.playerCanPlay = function(a) {
    for (var d = !1, b = 0; b < this._aPlayersHand[a].getLength(); b++) {
        var e = this._aPlayersHand[a].getCardByIndex(b);
        if (this.cardMatchTheWaste(e)) {
            d = !0;
            break
        }
    }
    return d
};
CGameBase.prototype._getCardRotation = function(a) {
    var d = 0;
    switch (this._aPlayersHand[a].getSide()) {
        case BOTTOM:
            d = 0;
            break;
        case LEFT:
            d = 90;
            break;
        case TOP:
            d = 180;
            break;
        case RIGHT:
            d = -90
    }
    return d
};
CGameBase.prototype.shuffle = function(a) {
    var d;
    for (d = a.length; d; d--) {
        var b = Math.floor(Math.random() * d);
        var e = a[d - 1];
        a[d - 1] = a[b];
        a[b] = e
    }
};
CGameBase.prototype.unload = function() {
    this._oUnoController.unload();
    this._oInterface.unload();
    this._oSummaryPanel.unload();
    this._oMsgBox.unload();
    createjs.Tween.removeAllTweens();
    s_oStage.removeAllChildren()
};
CGameBase.prototype.gameOver = function(a) {
    s_oGame.setPokiStart(!1);
    this.changeState(GAME_STATE_END);
    this.setOffTurn();
    this._showAllPlayersCards();
    this._showAllPlayersMatchScore();
    var d = this._calculateMatchScore(),
        b = this._aPlayersHand[a].getScore() + d;
    this._aPlayersHand[a].setOnTurn();
    this._aPlayersHand[a].setScore(b);
    var e = this._getPlayersRank();
    this._oSummaryPanel.setAndShow(e, a, d);
    b >= GAME_SCORE_WIN && (this._bEndGame = !0, this._oSummaryPanel.endMode(sprintf(TEXT_PLAYER_WON, this._aPlayersHand[a].getName())),
        $(s_oMain).trigger("share_event", b))
};
CGameBase.prototype.checkWinner = function() {
    for (var a = null, d = 0; d < this._aPlayersHand.length; d++)
        if (0 === this._aPlayersHand[d].getLength()) {
            a = d;
            break
        }
    return a
};
CGameBase.prototype._calculateMatchScore = function() {
    for (var a = 0, d = 0; d < this._aPlayersHand.length; d++) a += this._aPlayersHand[d].calculateHandScore();
    return a
};
CGameBase.prototype._showAllPlayersCards = function() {
    for (var a = 0; a < this._aPlayersHand.length; a++) this._aPlayersHand[a].getSide() !== BOTTOM && this._aPlayersHand[a].showAllCards()
};
CGameBase.prototype._showAllPlayersMatchScore = function() {
    for (var a = 0; a < this._aPlayersHand.length; a++) {
        var d = this._aPlayersHand[a].calculateHandScore();
        0 < this._aPlayersHand[a].getLength() ? this._aPlayersHand[a].showHandScore(sprintf(TEXT_PTS_TO_WINNER, d)) : this._aPlayersHand[a].showHandScore(TEXT_WINNER)
    }
};
CGameBase.prototype._getPlayersRank = function() {
    for (var a = [], d = 0; d < this._aPlayersHand.length; d++) {
        var b = this._aPlayersHand[d].getName(),
            e = this._aPlayersHand[d].getScore();
        a.push({
            name: b,
            score: e,
            index: d
        })
    }
    a.sort(function(c, f) {
        return c.score > f.score ? -1 : 1
    });
    return a
};
CGameBase.prototype.matchCanStart = function() {
    for (var a = !1, d = 0, b = 0; b < this._aPlayersHand.length; b++) this._aPlayersHand[b].getLength() === STARTING_NUM_CARDS && d++;
    d === NUM_PLAYERS && (a = !0);
    return a
};
CGameBase.prototype._checkUnoNotify = function(a, d, b) {
    a && (b === d ? (a = sprintf(TEXT_ALERT_1, NUM_PENALTY_CARDS), this._oUnoController.unoAnimation()) : (a = this._aPlayersHand[b].getName().toUpperCase(), a = sprintf(TEXT_ALERT_2, a, NUM_PENALTY_CARDS)), this._oUnoController.showAlertMsg(a))
};
CGameBase.prototype.canCardBeShown = function(a) {
    return this._aPlayersHand[a].getSide() === BOTTOM || DEBUG_SHOW_CARDS
};
CGameBase.prototype.getPlayersHand = function(a) {
    return this._aPlayersHand[a]
};
CGameBase.prototype.getNextPlayerToPlay = function() {
    return this._iNextPlayer
};
CGameBase.prototype.getCurColor = function(a) {
    return this._iCurrentColor
};
CGameBase.prototype.getLastCard = function(a) {
    return this._oUsedCards.getLastCard()
};
CGameBase.prototype.getGameState = function() {
    return this._iGameState
};
CGameBase.prototype.changeState = function(a) {
    this._iGameState = a
};
CGameBase.prototype.setPokiStart = function(a) {
    a && !this._bPokiStart ? (PokiSDK.gameplayStart(), this._bPokiStart = !0) : !a && this._bPokiStart && (PokiSDK.gameplayStop(), this._bPokiStart = !1)
};
CGameBase.prototype.update = function() {};
CGameBase.prototype._onCheck = function() {
    this._oSummaryPanel.hide()
};

function CGameSingle(a) {
    CGameBase.call(this, a);
    !0 === s_bFirstGame ? new CPanelTutorial : this._startGame()
}
CGameSingle.prototype = Object.create(CGameBase.prototype);
CGameSingle.prototype._startGame = function() {
    s_bFirstGame = !1;
    this._oUnoController.setVisible(!0);
    this._oUnoController.addEventListener(ON_APPLY_EFFECT, this.applyEffectOnCard, this);
    this._oUnoController.addEventListener(ON_APPLY_PENALITY, this.applyPenality, this);
    this._oUnoController.addEventListener(ON_UNO_CLICK, this._onUnoClick, this);
    this._oSummaryPanel.addEventListener(ON_NEXT, this._onConfirmNextMatch, this);
    this._oSummaryPanel.addEventListener(ON_HOME, this.onExit, this);
    this._oMsgBox.addEventListener(ON_HOME,
        this.onExit, this);
    this._setPieces();
    this.setPokiStart(!0)
};
CGameSingle.prototype._setPieces = function() {
    this._oDeck.initializeDeck();
    this._oDeck.shuffle();
    this.getFirstHand()
};
CGameSingle.prototype.setNewGame = function() {
    for (var a = 0; a < this._aPlayersHand.length; a++) this._aPlayersHand[a].setScore(0);
    this._oTurnManager.resetFirstPlayer()
};
CGameSingle.prototype.restart = function() {
    s_oGame.setPokiStart(!0);
    this.reset();
    this._setPieces()
};
CGameSingle.prototype._checkFirstCardEffect = function(a) {
    switch (a) {
        case EFFECT_SELECT_COLOR:
            this._oTurnManager.nextTurn();
            this._iCurPlayer = this._oTurnManager.getTurn();
            this._iNextPlayer = this._oTurnManager.getNextPlayer();
            this._applySelectColor();
            this._oTurnManager.prevTurn();
            break;
        case EFFECT_DRAW_FOUR:
            this._oTurnManager.nextTurn();
            this._iCurPlayer = this._oTurnManager.getTurn();
            this._iNextPlayer = this._oTurnManager.getNextPlayer();
            this._iNextPlayer = this._iCurPlayer = this._oTurnManager.getTurn();
            this._applyDrawFourEffect();
            this._oTurnManager.prevTurn();
            break;
        case EFFECT_STOP:
            this._applyStopTurn();
            break;
        case EFFECT_INVERT_TURN:
            2 !== NUM_PLAYERS && this._oTurnManager.nextTurn();
            this._applyInvertTurn();
            break;
        case EFFECT_DRAW_TWO_COLORED:
            this._applyDrawTwoColored();
            break;
        default:
            this._oTurnManager.nextTurn(), this._iCurPlayer = this._oTurnManager.getTurn(), this._iNextPlayer = this._oTurnManager.getNextPlayer(), 0 === this._iCurPlayer ? (this.onInputPlayer(this._iCurPlayer), this._oDeck.enableInputDraw()) : this._oAIManager.selectACard(this._iCurPlayer),
                this._aPlayersHand[this._iCurPlayer].setOnTurn()
    }
};
CGameSingle.prototype.onNextTurn = function() {
    this._bUNO = !1;
    var a = this.checkWinner();
    null !== a ? (this.gameOver(a), 0 === a && ($(s_oMain).trigger("save_score", this._calculateMatchScore()), PokiSDK.happyTime(1))) : (this.changeState(GAME_STATE_TURN_START), this.setOffTurn(), this._oDeck.enableInputDraw(), this._oTurnManager.nextTurn(), this._iCurPlayer = a = this._oTurnManager.getTurn(), this._iNextPlayer = this._oTurnManager.getNextPlayer(), this._aPlayersHand[a].setOnTurn(), 0 === a ? (this.onInputPlayer(a), this.playerCanPlay(a) ||
        this._oDeck.setHelp()) : this._oAIManager.selectACard(a))
};
CGameSingle.prototype.playCard = function(a, d) {
    var b = this._oTurnManager.getTurn(),
        e = !1;
    0 === b && (e = this.cardCanBePlayed(a, b));
    e && (this._oCardsContainer.addChildAt(this._oHandsContainer, this._oCardsContainer.numChildren), this._aPlayersHand[b].setOnTop(), this._oDeck.disableInputDraw(), this.offInputPlayer(0), b = this._aPlayersHand[b].getContainerPos(), e = this._oUsedCards.getGlobalPosition(), playSound("card", 1, !1), a.moveCard(e.x - b.x, e.y - b.y, 0, 300), a.showCard(), this._oUsedCards.setChildDepth(2))
};
CGameSingle.prototype.playedCard = function(a) {
    var d = this._oTurnManager.getTurn(),
        b = this._aPlayersHand[d].searchIndexCard(a);
    this._oUsedCards.pushCard(new CCard(0, 0, this._oUsedCards.getContainer(), a.getFotogram(), a.getRank(), a.getSuit(), a.getUniqueID(), 0));
    this._oUsedCards.disableInputUsedCards();
    this._oUsedCards.getLastCard().instantShow();
    this._aPlayersHand[d].removeCardByIndex(b);
    a.unload();
    4 !== this._oUsedCards.getLastCard().getSuit() && (this._iCurrentColor = this._oUsedCards.getLastCard().getSuit(),
        this._oInterface.refreshColor(this._iCurrentColor));
    this._aPlayersHand[d].organizeHand(b);
    this.checkUno(a.getEffect());
    0 !== d && 100 * Math.random() > CPU_FORGET_TO_CLICK_UNO[s_iDifficulty] && this._onUnoClick()
};
CGameSingle.prototype._onUnoClick = function() {
    !0 === this._bUNO && (this._bUNO = !1, this._aPlayersHand[this._iCurPlayer].checkUno())
};
CGameSingle.prototype.applyEffectOnCard = function(a) {
    this._checkEffect(a)
};
CGameSingle.prototype._applySelectColor = function() {
    if (0 === this._iCurPlayer) this.changeState(GAME_STATE_CHOOSE_COLOR), (new CSelectColorPanel(EFFECT_SELECT_COLOR)).addEventListener(ON_COLOR_SELECTED, function(d) {
        this._onActionSelectColor({
            colorindex: d
        })
    }, this);
    else {
        var a = {
            colorindex: this._oAIManager.onSelectColorCpu(this._iCurPlayer)
        };
        this._onActionSelectColor(a)
    }
};
CGameSingle.prototype._applyDrawFourEffect = function() {
    if (0 === this._iCurPlayer) this.changeState(GAME_STATE_CHOOSE_COLOR), (new CSelectColorPanel(EFFECT_DRAW_FOUR)).addEventListener(ON_COLOR_SELECTED, function(d) {
        this._onActionDrawFour({
            playerindex: this._iNextPlayer,
            colorindex: d
        })
    }, this);
    else {
        var a = this._oAIManager.onSelectColorCpu(this._iCurPlayer);
        this._onActionDrawFour({
            playerindex: this._iNextPlayer,
            colorindex: a
        })
    }
};
CGameSingle.prototype._applyStopTurn = function() {
    var a = this;
    this._oAnimation.stopTurn().then(function() {
        a._oTurnManager.nextTurn();
        a._notifyChangeTurn()
    })
};
CGameSingle.prototype._applyInvertTurn = function() {
    var a = this;
    this._oTurnManager.changeClockWise();
    2 === NUM_PLAYERS && this._oTurnManager.nextTurn();
    this._oAnimation.changeClockWise(s_oGame._oTurnManager.getClockWise()).then(function() {
        a._notifyChangeTurn()
    })
};
CGameSingle.prototype._applyDrawTwoColored = function() {
    this.drawCards(this._iNextPlayer, 2, 0, DRAW_TYPE_DRAW2_COLORED)
};
CGameSingle.prototype._applyNormalCardEffect = function() {
    this._notifyChangeTurn()
};
CGameSingle.prototype.drawCards = function(a, d, b, e) {
    this._checkUnoNotify(e === DRAW_TYPE_PENALITY ? !0 : !1, 0, a);
    this._checkNumberCardsToDraw(a, d, b, e)
};
CGameSingle.prototype._notifyChangeTurn = function() {
    s_oGame.onNextTurn()
};
CGameSingle.prototype.shuffleCards = function(a, d, b, e) {
    for (var c = this, f = this._oUsedCards.removeAllCardUnderTheDeck(), g = [], h = 0; h < f.length; h++) g.push(f[h].getFotogram());
    console.log(g);
    this._oAnimation.shuffleAnimation().then(function() {
        shuffle(g);
        c._oDeck.clearCards();
        c._oDeck.initializeFromData(g);
        c.checkForMoreDraws(a, d, b, e)
    })
};
CGameSingle.prototype._onAllCardsDrawCompleted = function(a, d) {
    this._checkEffectAfterDrawCompleted(a, d)
};
CGameSingle.prototype._checkIfCanStillPlayTheTurn = function(a) {
    this.playerCanPlay(a) ? (this.onInputPlayer(a), 0 !== this._iCurPlayer && this._oAIManager.selectACard(this._iCurPlayer)) : (this._aPlayersHand[a].centerContainer(), this._notifyChangeTurn())
};
CGameSingle.prototype._onActionDrawFour = function(a) {
    var d = this;
    this._iCurrentColor = a.colorindex;
    this._oAnimation.changeColor(this._iCurrentColor).then(function() {
        d._oInterface.refreshColor(d._iCurrentColor);
        d.drawCards(a.playerindex, NUM_WILD_CARDS, 0, DRAW_TYPE_DRAW4)
    })
};
CGameSingle.prototype._onActionSelectColor = function(a) {
    var d = this;
    this._iCurrentColor = a.colorindex;
    this._oAnimation.changeColor(this._iCurrentColor).then(function() {
        d._oInterface.refreshColor(d._iCurrentColor);
        d._notifyChangeTurn()
    })
};
CGameSingle.prototype._onConfirmNextMatch = function() {
    s_oMain.pokiShowCommercial(function() {
        $(s_oMain).trigger("show_interlevel_ad");
        s_oGame._bEndGame && (s_oGame._bEndGame = !1, s_oGame.setNewGame());
        s_oGame.restart()
    })
};
CGameSingle.prototype.onExit = function() {
    s_oGame.setPokiStart(!1);
    s_oMain.pokiShowCommercial(function() {
        s_oGame.unload();
        s_oMain.gotoMenu();
        $(s_oMain).trigger("end_session");
        $(s_oMain).trigger("show_interlevel_ad")
    })
};

function CGameSingleWithBot(a) {
    CGameSingle.call(this, a)
}
CGameSingleWithBot.prototype = Object.create(CGameSingle.prototype);
CGameSingleWithBot.prototype._startGame = function() {
    this._oUnoController.setVisible(!0);
    this._oUnoController.addEventListener(ON_APPLY_EFFECT, this.applyEffectOnCard, this);
    this._oUnoController.addEventListener(ON_APPLY_PENALITY, this.applyPenality, this);
    this._oUnoController.addEventListener(ON_UNO_CLICK, this._onUnoClick, this);
    this._oSummaryPanel.addEventListener(ON_NEXT, this._onConfirmNextMatch, this);
    this._oSummaryPanel.addEventListener(ON_HOME, this.onExit, this);
    this._oMsgBox.addEventListener(ON_HOME,
        this.onExit, this);
    this._setPieces();
    this._aPlayersHand[0].changeName(s_oNetworkManager.getPlayerNickname());
    this._aPlayersHand[1].changeName(s_oNetworkManager.getBotName())
};
CGameSingleWithBot.prototype._onConfirmNextMatch = function() {
    $(s_oMain).trigger("show_interlevel_ad");
    s_oGame._oSummaryPanel.waitingMode();
    var a = randomFloatBetween(200, 2E3);
    setTimeout(function() {
        if (s_oGame._bEndGame)
            if (.4 < Math.random()) s_oGame.onOpponentAcceptNextMatch();
            else s_oGame.opponentLeftTheGame();
        else s_oGame.onOpponentAcceptNextMatch()
    }, a)
};
CGameSingleWithBot.prototype.onOpponentAcceptNextMatch = function() {
    this._bEndGame && (this._bEndGame = !1, this.setNewGame());
    this.restart()
};
CGameSingleWithBot.prototype.opponentLeftTheGame = function() {
    var a = s_oNetworkManager.getBotName();
    this._oSummaryPanel.isShown() ? this._oSummaryPanel.playerQuitMode(sprintf(TEXT_QUIT_FROM_GAME, a)) : this._oMsgBox.isShown() || (this._oSummaryPanel.hide(), this._oMsgBox.show(sprintf(TEXT_QUIT_FROM_GAME, a)))
};

function CGameMulti(a) {
    CGameBase.call(this, a);
    this._bActionInProgress;
    this._aMessageQueue;
    this._startGame()
}
CGameMulti.prototype = Object.create(CGameBase.prototype);
CGameMulti.prototype._startGame = function() {
    this._bActionInProgress = !0;
    this._aMessageQueue = [];
    this._oUnoController.addEventListener(ON_APPLY_EFFECT, this.applyEffectOnCard, this);
    this._oUnoController.addEventListener(ON_APPLY_PENALITY, this.applyPenality, this);
    this._oUnoController.addEventListener(ON_UNO_CLICK, this._onUnoClick, this);
    this._oSummaryPanel.addEventListener(ON_NEXT, this._onConfirmNextMatch, this);
    this._oSummaryPanel.addEventListener(ON_HOME, this.onExit, this);
    this._oMsgBox.addEventListener(ON_HOME,
        this.onExit, this);
    this._initHandPlayers();
    s_oNetworkManager.addEventListener(ON_STATUS_OFFLINE, this._onConnectionCrashed, this);
    s_oNetworkManager.sendMsg(MSG_REQUEST_PIECES, "");
    this.setPokiStart(!0)
};
CGameMulti.prototype.setNewGame = function() {
    for (var a = 0; a < this._aPlayersHand.length; a++) this._aPlayersHand[a].setScore(0);
    this._oTurnManager.resetFirstPlayer()
};
CGameMulti.prototype.restart = function() {
    s_oGame.setPokiStart(!0);
    this.reset();
    s_oNetworkManager.sendMsg(MSG_REQUEST_PIECES, "")
};
CGameMulti.prototype._initHandPlayers = function() {
    for (var a = HAND_POS["num_player_" + NUM_PLAYERS], d = [], b = 0; b < a.length; b++) {
        var e = a[b];
        d.push({
            x: e.x,
            y: e.y,
            side: e.side
        })
    }
    e = s_oNetworkManager.getPlayerOrderID();
    for (b = 0; b < e; b++) a = d.pop(), d.splice(0, 0, a);
    for (b = 0; b < NUM_PLAYERS; b++) {
        e = d[b];
        var c = a = 0;
        e.x === CANVAS_WIDTH / 2 ? a = CARD_WIDTH / 2 : c = CARD_HEIGHT / 4;
        this._aPlayersHand[b].setPosition(a, c, d[b].x, d[b].y, d[b].side);
        this._aPlayersHand[b].changeName(s_oNetworkManager.getNicknameByID(b))
    }
};
CGameMulti.prototype._onPiecesReceived = function(a) {
    this._oUnoController.setVisible(!0);
    this._oDeck.initializeFromData(a);
    this.getFirstHand()
};
CGameMulti.prototype._checkFirstCardEffect = function(a) {
    switch (a) {
        case EFFECT_SELECT_COLOR:
            this.onActionStop();
            this._oTurnManager.nextTurn();
            this._iCurPlayer = this._oTurnManager.getTurn();
            this._iNextPlayer = this._oTurnManager.getNextPlayer();
            this._iCurPlayer === s_oNetworkManager.getPlayerOrderID() && this._applySelectColor();
            this._oTurnManager.prevTurn();
            break;
        case EFFECT_DRAW_FOUR:
            this.onActionStop();
            this._oTurnManager.nextTurn();
            this._iCurPlayer = this._oTurnManager.getTurn();
            this._iNextPlayer = this._oTurnManager.getNextPlayer();
            this._iCurPlayer === s_oNetworkManager.getPlayerOrderID() && (this._applyDrawFourEffect(), this._iNextPlayer = this._iCurPlayer = this._oTurnManager.getTurn());
            this._oTurnManager.prevTurn();
            break;
        case EFFECT_STOP:
            this.onActionStop();
            this._iCurPlayer === s_oNetworkManager.getPlayerOrderID() && this._applyStopTurn();
            break;
        case EFFECT_INVERT_TURN:
            2 !== NUM_PLAYERS && this._oTurnManager.nextTurn();
            this._onActionInvertTurn();
            break;
        case EFFECT_DRAW_TWO_COLORED:
            this._onActionDrawTwoColored({
                playerindex: this._iNextPlayer
            });
            break;
        default:
            this._oTurnManager.nextTurn(), this._iCurPlayer = this._oTurnManager.getTurn(), this._iNextPlayer = this._oTurnManager.getNextPlayer(), this._iCurPlayer === s_oNetworkManager.getPlayerOrderID() && (this.onInputPlayer(this._iCurPlayer), this._oDeck.enableInputDraw()), this._aPlayersHand[this._iCurPlayer].setOnTurn(), this.onActionStop()
    }
};
CGameMulti.prototype.onNextTurn = function() {
    this._bUNO = !1;
    var a = this.checkWinner();
    null !== a ? (this.gameOver(a), a === s_oNetworkManager.getPlayerOrderID() && PokiSDK.happyTime(1)) : (this.changeState(GAME_STATE_TURN_START), this.setOffTurn(), this._oDeck.enableInputDraw(), this._oTurnManager.nextTurn(), this._iCurPlayer = a = this._oTurnManager.getTurn(), this._iNextPlayer = this._oTurnManager.getNextPlayer(), this._aPlayersHand[a].setOnTurn(), a === s_oNetworkManager.getPlayerOrderID() && (this.onInputPlayer(a), this.playerCanPlay(a) ||
        this._oDeck.setHelp()));
    this.onActionStop()
};
CGameMulti.prototype.playCard = function(a, d) {
    var b = this._oTurnManager.getTurn(),
        e = !1,
        c = s_oNetworkManager.getPlayerOrderID();
    b === c && (e = this.cardCanBePlayed(a, b));
    e && (this._oCardsContainer.addChildAt(this._oHandsContainer, this._oCardsContainer.numChildren), this._aPlayersHand[b].setOnTop(), this._oDeck.disableInputDraw(), this.offInputPlayer(c), b = a.getUniqueID(), s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
        action: ACTION_USE_CARD,
        playerindex: c,
        cardindex: b
    })))
};
CGameMulti.prototype.playedCard = function(a) {
    var d = this._oTurnManager.getTurn(),
        b = this._aPlayersHand[d].searchIndexCard(a);
    this._oUsedCards.pushCard(new CCard(0, 0, this._oUsedCards.getContainer(), a.getFotogram(), a.getRank(), a.getSuit(), a.getUniqueID()));
    this._oUsedCards.disableInputUsedCards();
    this._oUsedCards.getLastCard().instantShow();
    this._aPlayersHand[d].removeCardByIndex(b);
    a.unload();
    4 !== this._oUsedCards.getLastCard().getSuit() && (this._iCurrentColor = this._oUsedCards.getLastCard().getSuit(), this._oInterface.refreshColor(this._iCurrentColor));
    this._aPlayersHand[d].organizeHand(b);
    this.onActionStop();
    d === s_oNetworkManager.getPlayerOrderID() && this.checkUno(a.getEffect())
};
CGameMulti.prototype._onUnoClick = function() {
    !0 === this._bUNO && (this._bUNO = !1, this._aPlayersHand[this._iCurPlayer].checkUno(), s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
        action: ACTION_ON_UNO_CLICK,
        playerindex: this._iCurPlayer
    })))
};
CGameMulti.prototype.applyEffectOnCard = function(a) {
    this._iCurPlayer === s_oNetworkManager.getPlayerOrderID() && this._checkEffect(a)
};
CGameMulti.prototype._applySelectColor = function() {
    this.changeState(GAME_STATE_CHOOSE_COLOR);
    (new CSelectColorPanel(EFFECT_SELECT_COLOR)).addEventListener(ON_COLOR_SELECTED, function(a) {
        a = {
            action: ACTION_SELECT_COLOR,
            playerindex: s_oNetworkManager.getPlayerOrderID(),
            colorindex: a
        };
        s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify(a))
    }, this)
};
CGameMulti.prototype._applyDrawFourEffect = function() {
    this.changeState(GAME_STATE_CHOOSE_COLOR);
    (new CSelectColorPanel(EFFECT_DRAW_FOUR)).addEventListener(ON_COLOR_SELECTED, function(a) {
        s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
            action: ACTION_DRAW_FOUR,
            playerindex: this._iNextPlayer,
            colorindex: a
        }))
    }, this)
};
CGameMulti.prototype._applyStopTurn = function() {
    s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
        action: ACTION_BLOCK_TURN
    }))
};
CGameMulti.prototype._applyInvertTurn = function() {
    s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
        action: ACTION_INVERT_TURN
    }))
};
CGameMulti.prototype._applyDrawTwoColored = function() {
    s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
        action: ACTION_DRAW_TWO_COLORED,
        playerindex: this._iNextPlayer
    }))
};
CGameMulti.prototype._applyNormalCardEffect = function() {
    this._notifyChangeTurn()
};
CGameMulti.prototype._notifyChangeTurn = function() {
    if (this._iCurPlayer === s_oNetworkManager.getPlayerOrderID()) {
        var a = {
            action: ACTION_NEXT_TURN,
            playerindex: s_oNetworkManager.getPlayerOrderID()
        };
        s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify(a))
    }
};
CGameMulti.prototype.shuffleCards = function(a, d, b, e) {
    for (var c = this, f = this._oUsedCards.removeAllCardUnderTheDeck(), g = [], h = 0; h < f.length; h++) g.push(f[h].getFotogram());
    this._oAnimation.shuffleAnimation().then(function() {
        c.onActionStop();
        c._iCurPlayer === s_oNetworkManager.getPlayerOrderID() && (shuffle(g), s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
            action: ACTION_ON_SHUFFLECARDS,
            playerindex: a,
            numberofcards: d,
            delay: b,
            drawtype: e,
            cards: g
        })))
    })
};
CGameMulti.prototype.drawCards = function(a, d, b, e) {
    s_oNetworkManager.sendMsg(MSG_MOVE, JSON.stringify({
        action: ACTION_ON_DRAWCARDS,
        playerindex: a,
        numberofcards: d,
        delay: b,
        drawtype: e
    }))
};
CGameMulti.prototype._onAllCardsDrawCompleted = function(a, d) {
    this._checkEffectAfterDrawCompleted(a, d);
    this.onActionStop()
};
CGameMulti.prototype._checkIfCanStillPlayTheTurn = function(a) {
    if (this.playerCanPlay(a)) this.onInputPlayer(a);
    else this._aPlayersHand[a].centerContainer(), this._notifyChangeTurn()
};
CGameMulti.prototype.onActionReceived = function(a) {
    this._aMessageQueue.push(a);
    this._evaluateMessageQueue()
};
CGameMulti.prototype.onActionStop = function() {
    this._bActionInProgress = !1;
    this._evaluateMessageQueue()
};
CGameMulti.prototype._evaluateMessageQueue = function() {
    if (0 !== this._aMessageQueue.length && !this._bActionInProgress) {
        this._bActionInProgress = !0;
        var a = this._aMessageQueue.shift();
        switch (a.action) {
            case ACTION_NEXT_TURN:
                this.onNextTurn();
                break;
            case ACTION_USE_CARD:
                this._onActionPlayCard(a);
                break;
            case ACTION_ON_SHUFFLECARDS:
                this._onActionShuffleCard(a);
                break;
            case ACTION_ON_DRAWCARDS:
                this._onActionDrawCards(a);
                break;
            case ACTION_ON_UNO_CLICK:
                this._onActionUnoClick(a);
                break;
            case ACTION_SELECT_COLOR:
                this._onActionSelectColor(a);
                break;
            case ACTION_DRAW_FOUR:
                this._onActionDrawFour(a);
                break;
            case ACTION_BLOCK_TURN:
                this._onActionBlockTurn(a);
                break;
            case ACTION_INVERT_TURN:
                this._onActionInvertTurn(a);
                break;
            case ACTION_DRAW_TWO_COLORED:
                this._onActionDrawTwoColored(a)
        }
    }
};
CGameMulti.prototype._onActionPlayCard = function(a) {
    var d = a.playerindex,
        b = this._aPlayersHand[d].getContainerPos(),
        e = this._oUsedCards.getGlobalPosition();
    a = this._aPlayersHand[d].getCardByUniqueID(a.cardindex);
    playSound("card", 1, !1);
    a.moveCard(e.x - b.x, e.y - b.y, 0, 300);
    a.showCard();
    this._oUsedCards.setChildDepth(2)
};
CGameMulti.prototype._onActionShuffleCard = function(a) {
    var d = a.playerindex,
        b = a.numberofcards,
        e = a.delay,
        c = a.drawtype;
    a = a.cards;
    this._oDeck.clearCards();
    this._oDeck.initializeFromData(a);
    this.checkForMoreDraws(d, b, e, c)
};
CGameMulti.prototype._onActionDrawCards = function(a) {
    var d = a.drawtype,
        b = a.numberofcards,
        e = a.delay;
    a = a.playerindex;
    this._checkUnoNotify(d === DRAW_TYPE_PENALITY ? !0 : !1, s_oNetworkManager.getPlayerOrderID(), a);
    this._checkNumberCardsToDraw(a, b, e, d)
};
CGameMulti.prototype._onActionUnoClick = function(a) {
    this._aPlayersHand[a.playerindex].checkUno();
    this.onActionStop()
};
CGameMulti.prototype._onActionSelectColor = function(a) {
    var d = this;
    this._iCurrentColor = a.colorindex;
    this._oAnimation.changeColor(this._iCurrentColor).then(function() {
        d._oInterface.refreshColor(d._iCurrentColor);
        d._notifyChangeTurn();
        d.onActionStop()
    })
};
CGameMulti.prototype._onActionDrawFour = function(a) {
    var d = this;
    this._iCurrentColor = a.colorindex;
    this._oAnimation.changeColor(this._iCurrentColor).then(function() {
        d._oInterface.refreshColor(d._iCurrentColor);
        a = {
            playerindex: a.playerindex,
            numberofcards: NUM_WILD_CARDS,
            delay: 0,
            drawtype: DRAW_TYPE_DRAW4
        };
        d._onActionDrawCards(a)
    })
};
CGameMulti.prototype._onActionBlockTurn = function(a) {
    var d = this;
    this._oAnimation.stopTurn().then(function() {
        d._oTurnManager.nextTurn();
        d._notifyChangeTurn();
        d.onActionStop()
    })
};
CGameMulti.prototype._onActionInvertTurn = function(a) {
    var d = this;
    this._oTurnManager.changeClockWise();
    2 === NUM_PLAYERS && this._oTurnManager.nextTurn();
    this._oAnimation.changeClockWise(s_oGame._oTurnManager.getClockWise()).then(function() {
        d._notifyChangeTurn();
        d.onActionStop()
    })
};
CGameMulti.prototype._onActionDrawTwoColored = function(a) {
    a = {
        playerindex: a.playerindex,
        numberofcards: 2,
        delay: 0,
        drawtype: DRAW_TYPE_DRAW2_COLORED
    };
    this._onActionDrawCards(a)
};
CGameMulti.prototype.onExit = function() {
    s_oGame.setPokiStart(!1);
    s_oMain.pokiShowCommercial(function() {
        s_oGame.unload();
        s_oMain.gotoMenu();
        $(s_oMain).trigger("end_session");
        $(s_oMain).trigger("show_interlevel_ad")
    });
    s_oNetworkManager.disconnect()
};
CGameMulti.prototype._onConfirmNextMatch = function() {
    s_oMain.pokiShowCommercial(function() {
        $(s_oMain).trigger("show_interlevel_ad");
        s_oGame._oSummaryPanel.waitingMode();
        s_oNetworkManager.sendMsg(MSG_ACCEPT_NEXTMATCH, "")
    })
};
CGameMulti.prototype.onOpponentAcceptNextMatch = function() {
    this._bEndGame && (this._bEndGame = !1, this.setNewGame());
    this.restart()
};
CGameMulti.prototype.opponentLeftTheGame = function(a) {
    a = s_oNetworkManager.getNicknameByID(a);
    this._oSummaryPanel.isShown() ? this._oSummaryPanel.playerQuitMode(sprintf(TEXT_QUIT_FROM_GAME, a)) : this._oMsgBox.isShown() || (this._oSummaryPanel.hide(), this._oMsgBox.show(sprintf(TEXT_QUIT_FROM_GAME, a)))
};
CGameMulti.prototype._onConnectionCrashed = function() {
    this._oSummaryPanel.hide();
    this._oMsgBox.show(TEXT_SOMETHING_WENT_WRONG)
};

function CInterface() {
    var a, d, b, e, c, f, g, h, l, k, m, p, n = null,
        r = null,
        z;
    this._init = function() {
        z = new createjs.Container;
        var w = s_oSpriteLibrary.getSprite("but_exit");
        c = CANVAS_WIDTH - w.height / 2 - 10;
        f = w.height / 2 + 10;
        k = new CGfxButton(c, f, w, z);
        k.addEventListener(ON_MOUSE_UP, this._onExit, this);
        b = CANVAS_WIDTH - w.width / 2 - 100;
        e = w.height / 2 + 10;
        if (!1 === DISABLE_SOUND_MOBILE || !1 === s_bMobile) w = s_oSpriteLibrary.getSprite("audio_icon"), l = new CToggle(b, e, w, s_bAudioActive, z), l.addEventListener(ON_MOUSE_UP, this._onAudioToggle,
            this);
        w = window.document;
        var v = w.documentElement;
        n = v.requestFullscreen || v.mozRequestFullScreen || v.webkitRequestFullScreen || v.msRequestFullscreen;
        r = w.exitFullscreen || w.mozCancelFullScreen || w.webkitExitFullscreen || w.msExitFullscreen;
        !1 === ENABLE_FULLSCREEN && (n = !1);
        n && screenfull.isEnabled && (w = s_oSpriteLibrary.getSprite("but_fullscreen"), a = w.width / 4 + 10, d = w.height / 2 + 10, m = new CToggle(a, d, w, s_bFullscreen, z), m.addEventListener(ON_MOUSE_UP, this._onFullscreen, this));
        w = s_oSpriteLibrary.getSprite("colors");
        w = new createjs.SpriteSheet({
            images: [w],
            frames: {
                width: 103,
                height: 102,
                regX: 51.5,
                regY: 51
            },
            animations: {
                red: [0],
                green: [1],
                blue: [2],
                yellow: [3]
            }
        });
        g = CANVAS_WIDTH / 2 + 220;
        h = CANVAS_HEIGHT / 2 - 60;
        p = new createjs.Sprite(w, 0);
        p.stop();
        p.x = g;
        p.y = h;
        s_oStage.addChild(z);
        this.refreshButtonPos()
    };
    this.refreshColor = function(w) {
        p.gotoAndStop(w);
        s_oStage.addChildAt(p, 1)
    };
    this.unload = function() {
        if (!1 === DISABLE_SOUND_MOBILE || !1 === s_bMobile) l.unload(), l = null;
        k.unload();
        n && screenfull.isEnabled && m.unload();
        s_oInterface = null
    };
    this.refreshButtonPos = function() {
        k.setPosition(c -
            s_iOffsetX, s_iOffsetY + f);
        !1 !== DISABLE_SOUND_MOBILE && !1 !== s_bMobile || l.setPosition(b - s_iOffsetX, s_iOffsetY + e);
        n && screenfull.isEnabled && m.setPosition(a + s_iOffsetX, d + s_iOffsetY)
    };
    this.setOnTop = function() {
        s_oStage.addChildAt(z, s_oStage.numChildren)
    };
    this._onAudioToggle = function() {
        Howler.mute(s_bAudioActive);
        s_bAudioActive = !s_bAudioActive
    };
    this._onExit = function() {
        new CAreYouSurePanel(s_oGame.onExit)
    };
    this._onRestart = function() {
        s_oGame.restart()
    };
    this.resetFullscreenBut = function() {
        n && screenfull.isEnabled &&
            m.setActive(s_bFullscreen)
    };
    this._onFullscreen = function() {
        s_bFullscreen ? r.call(window.document) : n.call(window.document.documentElement);
        sizeHandler()
    };
    s_oInterface = this;
    this._init();
    return this
}
var s_oInterface = null;

function CCreditsPanel() {
    var a, d, b, e, c;
    this._init = function() {
        d = new createjs.Shape;
        d.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        d.alpha = 0;
        d.on("mousedown", function() {});
        s_oStage.addChild(d);
        (new createjs.Tween.get(d)).to({
            alpha: .7
        }, 500);
        b = new createjs.Container;
        s_oStage.addChild(b);
        var f = s_oSpriteLibrary.getSprite("credits_panel"),
            g = createBitmap(f);
        g.regX = f.width / 2;
        g.regY = f.height / 2;
        b.addChild(g);
        b.x = CANVAS_WIDTH / 2;
        b.y = CANVAS_HEIGHT + f.height / 2;
        a = b.y;
        (new createjs.Tween.get(b)).to({
            y: CANVAS_HEIGHT /
                2 - 40
        }, 500, createjs.Ease.quartIn);
        g = new createjs.Text(TEXT_DEVELOPED, "20px " + PRIMARY_FONT, "#ffffff");
        g.y = -f.height / 2 + 80;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineWidth = 300;
        b.addChild(g);
        f = new createjs.Text("www.chaindeckteam.com", "30px " + PRIMARY_FONT, "#ffffff");
        f.y = 80;
        f.textAlign = "center";
        f.textBaseline = "middle";
        f.lineWidth = 500;
        b.addChild(f);
        f = new createjs.Text("v1.03", "14px " + PRIMARY_FONT, "#ffffff");
        f.x = -260;
        f.y = 140;
        f.textAlign = "left";
        f.textBaseline = "middle";
        f.lineWidth = 500;
        b.addChild(f);
        f =
            s_oSpriteLibrary.getSprite("ctl_logo");
        c = createBitmap(f);
        c.on("click", this._onLogoButRelease);
        c.regX = f.width / 2;
        c.regY = f.height / 2;
        b.addChild(c);
        f = s_oSpriteLibrary.getSprite("but_exit");
        e = new CGfxButton(230, -107, f, b);
        e.addEventListener(ON_MOUSE_UP, this.unload, this)
    };
    this.unload = function() {
        e.setClickable(!1);
        (new createjs.Tween.get(d)).to({
            alpha: 0
        }, 500);
        (new createjs.Tween.get(b)).to({
            y: a
        }, 400, createjs.Ease.backIn).call(function() {
            s_oStage.removeChild(d);
            s_oStage.removeChild(b);
            e.unload()
        });
        d.off("mousedown",
            function() {});
        c.off("mousedown", this._onLogoButRelease)
    };
    this._onLogoButRelease = function() {};
    this._init()
}

function CSelectColorPanel(a) {
    var d, b, e, c, f, g, h = this,
        l, k, m, p;
    this._init = function() {
        b = [];
        e = [];
        a === EFFECT_SELECT_COLOR && playSound("special_card", .5, !1);
        c = new createjs.Shape;
        c.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        c.alpha = 0;
        c.on("mousedown", function() {});
        s_oStage.addChild(c);
        (new createjs.Tween.get(c, {
            override: !0
        })).to({
            alpha: .7
        }, 500);
        f = new createjs.Container;
        s_oStage.addChild(f);
        g = new createjs.Container;
        f.addChild(g);
        var n = s_oSpriteLibrary.getSprite("select_color_panel"),
            r = createBitmap(n);
        r.regX = n.width / 2;
        r.regY = n.height / 2;
        f.addChildAt(r, 0);
        f.x = CANVAS_WIDTH / 2;
        f.y = CANVAS_HEIGHT + n.height / 2;
        d = f.y;
        (new createjs.Tween.get(f, {
            override: !0
        })).to({
            y: CANVAS_HEIGHT / 2 - 40
        }, 600, createjs.Ease.backOut);
        new CTLText(f, -250, -n.height / 2 + 10, 500, 110, 50, "center", "#fff", PRIMARY_FONT, 1, 0, 0, TEXT_SELECT_COLOR, !0, !0, !0, !1);
        g.y = f.getBounds().height / 5;
        n = s_oSpriteLibrary.getSprite("but_red");
        l = new CGfxButton(-190, -20, n, g);
        l.addEventListener(ON_MOUSE_UP, function() {
            h.onSelectColor(0);
            g
        });
        n = s_oSpriteLibrary.getSprite("but_green");
        k = new CGfxButton(-65, -20, n, g);
        k.addEventListener(ON_MOUSE_UP, function() {
            h.onSelectColor(1);
            g
        });
        n = s_oSpriteLibrary.getSprite("but_blue");
        m = new CGfxButton(65, -20, n, g);
        m.addEventListener(ON_MOUSE_UP, function() {
            h.onSelectColor(2);
            g
        });
        n = s_oSpriteLibrary.getSprite("but_yellow");
        p = new CGfxButton(190, -20, n, g);
        p.addEventListener(ON_MOUSE_UP, function() {
            h.onSelectColor(3);
            g
        })
    };
    this.unload = function() {
        s_oStage.removeChild(c);
        s_oStage.removeChild(f);
        l.unload();
        k.unload();
        m.unload();
        p.unload();
        c.off("mousedown",
            function() {})
    };
    this.disableButtons = function() {
        l.setClickable(!1);
        k.setClickable(!1);
        m.setClickable(!1);
        p.setClickable(!1)
    };
    this.addEventListener = function(n, r, z) {
        b[n] = r;
        e[n] = z
    };
    this.onSelectColor = function(n) {
        (new createjs.Tween.get(c, {
            override: !0
        })).to({
            alpha: 0
        }, 500);
        (new createjs.Tween.get(f, {
            override: !0
        })).to({
            y: d
        }, 400, createjs.Ease.backIn);
        h.disableButtons();
        b[ON_COLOR_SELECTED] && b[ON_COLOR_SELECTED].call(e[ON_COLOR_SELECTED], n, a)
    };
    h = this;
    this._init()
}

function CAreYouSurePanel(a) {
    var d, b, e, c, f;
    this._init = function(h) {
        c = new createjs.Shape;
        c.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        c.alpha = 0;
        c.on("mousedown", function() {});
        s_oStage.addChild(c);
        (new createjs.Tween.get(c)).to({
            alpha: .7
        }, 500);
        f = new createjs.Container;
        s_oStage.addChildAt(f, s_oStage.numChildren);
        h = s_oSpriteLibrary.getSprite("credits_panel");
        var l = createBitmap(h);
        l.regX = h.width / 2;
        l.regY = h.height / 2;
        f.addChild(l);
        f.x = CANVAS_WIDTH / 2;
        f.y = CANVAS_HEIGHT + h.height / 2;
        d = f.y;
        (new createjs.Tween.get(f)).to({
            y: CANVAS_HEIGHT / 2 - 40
        }, 500, createjs.Ease.quartIn).call(function() {});
        (new CTLText(f, -250, -130, 500, 150, 50, "center", "#000000", PRIMARY_FONT, 1, 0, 0, TEXT_ARE_SURE, !0, !0, !0, !1)).setOutline(5);
        new CTLText(f, -250, -130, 500, 150, 50, "center", "#fff", PRIMARY_FONT, 1, 0, 0, TEXT_ARE_SURE, !0, !0, !0, !1);
        b = new CGfxButton(110, 80, s_oSpriteLibrary.getSprite("but_yes_big"), f);
        b.addEventListener(ON_MOUSE_UP, this._onButYes, this);
        e = new CGfxButton(-110, 80, s_oSpriteLibrary.getSprite("but_exit_big"),
            f);
        e.addEventListener(ON_MOUSE_UP, this._onButNo, this)
    };
    this._onButYes = function() {
        e.setClickable(!1);
        b.setClickable(!1);
        (new createjs.Tween.get(c)).to({
            alpha: 0
        }, 500);
        (new createjs.Tween.get(f)).to({
            y: d
        }, 400, createjs.Ease.backIn).call(function() {
            a();
            g.unload()
        })
    };
    this._onButNo = function() {
        e.setClickable(!1);
        b.setClickable(!1);
        (new createjs.Tween.get(c)).to({
            alpha: 0
        }, 500);
        (new createjs.Tween.get(f)).to({
            y: d
        }, 400, createjs.Ease.backIn).call(function() {
            g.unload()
        })
    };
    this.unload = function() {
        e.unload();
        b.unload();
        s_oStage.removeChild(c);
        s_oStage.removeChild(f);
        c.off("mousedown", function() {})
    };
    var g = this;
    this._init(a)
}

function CAIManager() {
    var a, d, b;
    this._init = function() {};
    this.unload = function() {};
    this._calculateColorDominance = function(e) {
        for (var c = [0, 0, 0, 0], f = 0; f < e.length; f++) {
            var g = e[f];
            g.getSuit()
        }
        for (f = 0; f < e.length; f++) g = e[f], g = g.getSuit(), c[g]++;
        return indexOfMax(c)
    };
    this.onSelectColorCpu = function(e) {
        e = s_oGame.getPlayersHand(e).getAllCards();
        return this._calculateColorDominance(e)
    };
    this.selectACard = function(e, c) {
        var f = s_oGame.getPlayersHand(e).getAllCards();
        d = e;
        a = s_oGame.getCurColor();
        b = s_oGame.getLastCard();
        s_oGame.getGameState();
        this._evaluateMoves(f)
    };
    this._evaluateMoves = function(e) {
        var c = null;
        switch (s_iDifficulty) {
            case MODE_EASY:
                c = this._evaluateCardsEasy(e);
                break;
            case MODE_MEDIUM:
                c = this._evaluateCardsMedium(e);
                break;
            case MODE_HARD:
                c = this._evaluateCardsHard(e)
        }
        null === c ? s_oGame.drawCards(d, 1, 1E3, DRAW_TYPE_NORMAL) : s_oGame.cpuPlayCard(c)
    };
    this._evaluateCardsEasy = function(e) {
        e = this._filterPlayableCards(e);
        for (var c = [], f = 0; f < e.length; f++) {
            var g = e[f];
            10 > g.getRank() ? g.getSuit() === a ? c.push({
                    oCard: g,
                    iValue: 6
                }) :
                g.getRank() === b.getRank() && c.push({
                    oCard: g,
                    iValue: 5
                }) : (g.getSuit() === a ? c.push({
                    oCard: g,
                    iValue: 4
                }) : g.getRank() === b.getRank() && c.push({
                    oCard: g,
                    iValue: 3
                }), 13 === g.getRank() && c.push({
                    oCard: g,
                    iValue: 2
                }), 14 === g.getRank() && c.push({
                    oCard: g,
                    iValue: 1
                }))
        }
        return this._findBestCard(c)
    };
    this._evaluateCardsMedium = function(e) {
        e = this._filterPlayableCards(e);
        for (var c = [], f = 0; f < e.length; f++) {
            var g = e[f];
            10 > g.getRank() ? g.getSuit() === a ? c.push({
                oCard: g,
                iValue: 3
            }) : g.getRank() === b.getRank() && c.push({
                oCard: g,
                iValue: 2
            }) : (g.getSuit() ===
                a ? c.push({
                    oCard: g,
                    iValue: 5
                }) : g.getRank() === b.getRank() && c.push({
                    oCard: g,
                    iValue: 4
                }), 13 === g.getRank() && c.push({
                    oCard: g,
                    iValue: 1
                }), 14 === g.getRank() && c.push({
                    oCard: g,
                    iValue: 6
                }))
        }
        return this._findBestCard(c)
    };
    this._evaluateCardsHard = function(e) {
        e = this._filterPlayableCards(e);
        for (var c = [], f = 0; f < e.length; f++) {
            var g = e[f];
            10 > g.getRank() ? g.getSuit() === a ? c.push({
                oCard: g,
                iValue: 6 + g.getRank()
            }) : g.getRank() === b.getRank() && c.push({
                oCard: g,
                iValue: 5
            }) : (g.getSuit() === a ? c.push({
                    oCard: g,
                    iValue: 4
                }) : g.getRank() === b.getRank() &&
                c.push({
                    oCard: g,
                    iValue: 3
                }), 13 === g.getRank() && c.push({
                    oCard: g,
                    iValue: 2
                }), 14 === g.getRank() && c.push({
                    oCard: g,
                    iValue: 1
                }))
        }
        if (this._isPlayerClosing())
            for (f = 0; f < c.length; f++) g = c[f].oCard, 14 === g.getRank() && (c[f].iValue = 100), 13 === g.getRank() && (c[f].iValue = 90), 12 === g.getRank() && (c[f].iValue = 80), 11 === g.getRank() && (c[f].iValue = 70), 10 === g.getRank() && (c[f].iValue = 60);
        return this._findBestCard(c)
    };
    this._isPlayerClosing = function() {
        var e = s_oGame.getNextPlayerToPlay(),
            c = s_oGame.getPlayersHand(0).getAllCards(),
            f = !1;
        0 === e && c.length <= PLAYER_NUM_CARDS_WARNING && (f = !0);
        return f
    };
    this._getNormalCards = function(e) {
        for (var c = [], f = 0; f < e.length; f++) {
            var g = e[f];
            10 > g.getRank() && c.push(g)
        }
        return c
    };
    this._getSameColorCards = function(e, c) {
        for (var f = [], g = 0; g < e.length; g++) {
            var h = e[g];
            h.getSuit() === c && f.push(h)
        }
        return f
    };
    this._getSameRankCards = function(e, c) {
        for (var f = [], g = 0; g < e.length; g++) {
            var h = e[g];
            h.getRank() === c && f.push(h)
        }
        return f
    };
    this._findBestCard = function(e) {
        0 === e.length ? e = null : (e.sort(function(c, f) {
            return parseFloat(f.iValue) -
                parseFloat(c.iValue)
        }), e = this._getAllCardsByValue(e, e[0].iValue), e = e[Math.floor(Math.random() * e.length)]);
        return e
    };
    this._getAllCardsByValue = function(e, c) {
        for (var f = [], g = 0; g < e.length; g++) e[g].iValue === c && f.push(e[g].oCard);
        return f
    };
    this._filterPlayableCards = function(e) {
        for (var c = [], f = 0; f < e.length; f++) {
            var g = e[f];
            g.getSuit() === a ? c.push(g) : g.getRank() === b.getRank() ? c.push(g) : 13 === g.getRank() && c.push(g)
        }
        0 === c.length && (c = this._getSameRankCards(e, 14));
        return c
    };
    this._debugCards = function(e) {
        for (var c =
                0; c < e.length; c++) {
            var f = e[c];
            console.log(c + " Card---\x3e rank:" + f.getRank() + " suit:" + f.getSuit())
        }
    };
    this._init()
}

function CUnoController() {
    var a, d, b, e, c;
    this._init = function() {
        a = [];
        d = [];
        e = new createjs.Container;
        e.visible = !1;
        s_oStage.addChild(e);
        var g = s_oSpriteLibrary.getSprite("but_uno");
        c = new CGfxButton(CANVAS_WIDTH / 2 + 222, CANVAS_HEIGHT / 2 + 70, g, e);
        c.addEventListener(ON_MOUSE_UP, this._onButUno, this);
        b = new CTLText(e, CANVAS_WIDTH / 2 + 280, CANVAS_HEIGHT / 2, 200, 150, 50, "center", "#fff", PRIMARY_FONT, 1, 0, 0, sprintf(TEXT_ALERT_1, NUM_PENALTY_CARDS), !0, !0, !0, !1);
        b.setAlpha(0)
    };
    this.unload = function() {
        c.unload()
    };
    this.addEventListener =
        function(g, h, l) {
            a[g] = h;
            d[g] = l
        };
    this.setVisible = function(g) {
        e.visible = g
    };
    this.check = function(g) {
        !0 === s_oGame.getbUNO() ? setTimeout(function() {
            !0 === s_oGame.getbUNO() ? f._triggerPenality() : f._triggerEffect(g)
        }, 2E3) : f._triggerEffect(g)
    };
    this._triggerPenality = function() {
        a[ON_APPLY_PENALITY] && a[ON_APPLY_PENALITY].call(d[ON_APPLY_PENALITY])
    };
    this._triggerEffect = function(g) {
        a[ON_APPLY_EFFECT] && a[ON_APPLY_EFFECT].call(d[ON_APPLY_EFFECT], g)
    };
    this._onButUno = function() {
        a[ON_UNO_CLICK] && a[ON_UNO_CLICK].call(d[ON_UNO_CLICK])
    };
    this.showAlertMsg = function(g) {
        b.refreshText(g);
        createjs.Tween.get(b.getText()).to({
            alpha: 1
        }, 400).wait(4E3).to({
            alpha: 0
        }, 400).call(function() {
            c.removeAnimation()
        })
    };
    this.unoAnimation = function() {
        c.trembleAnimation()
    };
    var f = this;
    this._init()
}

function CSummaryPanel(a) {
    var d, b, e, c, f, g, h, l, k, m, p, n, r, z;
    this._init = function() {
        d = [];
        b = [];
        f = new createjs.Shape;
        f.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        f.alpha = 0;
        f.on("mousedown", function() {});
        a.addChild(f);
        h = new createjs.Container;
        h.alpha = 0;
        h.visible = !1;
        a.addChild(h);
        var v = s_oSpriteLibrary.getSprite("msg_box");
        g = createBitmap(v);
        v = g.getBounds();
        g.regX = v.width / 2;
        g.regY = v.height / 2;
        g.x = CANVAS_WIDTH / 2;
        g.y = CANVAS_HEIGHT / 2;
        h.addChild(g);
        m = new createjs.Container;
        m.x = g.x;
        m.y =
            g.y - 10;
        h.addChild(m);
        var B = NUM_PLAYERS;
        v = 40 * B;
        c = [];
        for (var u = 0; u < B; u++) c[u] = new CPlayerInfo(0, 0, m, "szPlayerName"), c[u].setPosition(0, -v / 2 + v / (B - 1) * u, BOTTOM);
        e = "#35bd1b";
        k = new createjs.Text(0, " 30px " + PRIMARY_FONT, e);
        k.textBaseline = "middle";
        m.addChild(k);
        B = CANVAS_WIDTH / 2;
        u = CANVAS_HEIGHT / 2 - 185;
        v = 150;
        l = new CTLText(h, B - 250, u - v / 2, 500, v, 50, "center", "#fff", PRIMARY_FONT, 1, 0, 0, TEXT_SUMMARY, !0, !0, !0, !1);
        v = s_oSpriteLibrary.getSprite("cup_icon");
        p = createBitmap(v);
        p.regX = v.width / 2;
        p.regY = v.height / 2;
        p.x = -300;
        p.y =
            c[0].getTextScorePos().y;
        p.visible = !1;
        m.addChild(p);
        v = s_oSpriteLibrary.getSprite("but_home");
        n = new CGfxButton(CANVAS_WIDTH / 2 - 180, CANVAS_HEIGHT / 2 + 170, v, h);
        n.addEventListener(ON_MOUSE_DOWN, this._onExit, this);
        v = s_oSpriteLibrary.getSprite("but_show");
        r = new CGfxButton(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 170, v, h);
        r.addEventListener(ON_MOUSE_DOWN, this._onShow, this);
        v = s_oSpriteLibrary.getSprite("but_next");
        z = new CGfxButton(CANVAS_WIDTH / 2 + 180, CANVAS_HEIGHT / 2 + 170, v, h);
        z.addEventListener(ON_MOUSE_DOWN, this._onNext,
            this);
        z.pulseAnimation()
    };
    this.unload = function() {
        z.unload();
        r.unload();
        n.unload();
        f.removeAllEventListeners();
        h.removeAllEventListeners();
        a.removeChild(f);
        a.removeChild(h)
    };
    this.addEventListener = function(v, B, u) {
        d[v] = B;
        b[v] = u
    };
    this.setAndShow = function(v, B, u) {
        for (var x = 0; x < c.length; x++)
            if (c[x].setName(v[x].name), c[x].setScore(v[x].score + " /" + GAME_SCORE_WIN), v[x].index === B) {
                var q = c[x].getTextScorePos();
                k.x = q.x + 46;
                k.y = q.y + 18;
                k.text = "(+" + u + ")";
                c[x].highlight()
            }
        playSound("game_over", 1, !1);
        h.visible = !0;
        createjs.Tween.get(f).to({
            alpha: .7
        }, 500);
        createjs.Tween.get(h).to({
            alpha: 1
        }, 500)
    };
    this.reset = function() {
        h.visible = !1;
        f.alpha = 0;
        f.on("mousedown", function() {});
        p.visible = !1;
        l.setY(CANVAS_HEIGHT / 2 - 185 - 75);
        l.refreshText(TEXT_SUMMARY);
        m.visible = !0;
        n.setX(CANVAS_WIDTH / 2 - 180);
        r.setX(CANVAS_WIDTH / 2);
        z.setX(CANVAS_WIDTH / 2 + 180);
        n.setVisible(!0);
        r.setVisible(!0);
        z.setVisible(!0);
        var v = s_oSpriteLibrary.getSprite("but_next");
        z.setImage(v);
        for (v = 0; v < c.length; v++) c[v].enable(), c[v].setNameColor("#FFF")
    };
    this.show =
        function() {
            h.visible = !0;
            f.alpha = .7;
            f.removeAllEventListeners();
            f.on("mousedown", function() {})
        };
    this.hide = function() {
        h.visible = !1;
        f.alpha = .01;
        f.removeAllEventListeners();
        f.on("mousedown", this.show, this)
    };
    this.waitingMode = function() {
        h.visible = !0;
        h.alpha = 1;
        f.alpha = .7;
        m.visible = !1;
        l.refreshText(TEXT_WAIT_OPPONENT);
        l.setY(CANVAS_HEIGHT / 2 - 50 - 75);
        n.setX(CANVAS_WIDTH / 2 - 100);
        z.setVisible(!1);
        r.setX(CANVAS_WIDTH / 2 + 100)
    };
    this.playerQuitMode = function(v) {
        h.visible = !0;
        h.alpha = 1;
        f.alpha = .7;
        l.refreshText(v.toUpperCase());
        n.setX(CANVAS_WIDTH / 2 - 100);
        z.setVisible(!1);
        r.setX(CANVAS_WIDTH / 2 + 100)
    };
    this.endMode = function(v) {
        l.refreshText(v.toUpperCase());
        v = s_oSpriteLibrary.getSprite("but_restart");
        z.setImage(v);
        c[0].setNameColor(e);
        p.visible = !0
    };
    this.isShown = function() {
        return h.visible
    };
    this.stopTweens = function() {
        createjs.Tween.removeTweens(f);
        createjs.Tween.removeTweens(h)
    };
    this._onExit = function() {
        w.stopTweens();
        d[ON_HOME] && d[ON_HOME].call(b[ON_HOME])
    };
    this._onShow = function() {
        w.stopTweens();
        d[ON_CHECK] && d[ON_CHECK].call(b[ON_CHECK])
    };
    this._onNext = function() {
        w.stopTweens();
        d[ON_NEXT] && d[ON_NEXT].call(b[ON_NEXT])
    };
    this._init();
    var w = this;
    return this
}

function CPlayerInfo(a, d, b, e) {
    var c, f, g, h, l, k, m, p, n, r, z;
    this._init = function(w, v, B, u) {
        c = u;
        f = 10;
        k = new createjs.Container;
        k.x = w;
        k.y = v;
        B.addChild(k);
        m = new createjs.Container;
        k.addChild(m);
        w = s_oSpriteLibrary.getSprite("line_player");
        g = w.width / 2;
        h = w.height;
        w = new createjs.SpriteSheet({
            images: [w],
            frames: {
                width: g,
                height: h,
                regX: g / 2,
                regY: h / 2
            },
            animations: {
                off: [0],
                on: [1],
                idle: {
                    frames: [0, 1],
                    speed: .1
                }
            }
        });
        p = createSprite(w, "off", g / 2, h / 2, g, h);
        p.stop();
        k.addChild(p);
        l = 40;
        n = new CTLText(m, 0, 0, 340, l, 30, "left", "#fff", PRIMARY_FONT,
            1, 0, 0, c, !0, !0, !1, !1);
        w = s_oSpriteLibrary.getSprite("score_icon");
        z = createBitmap(w);
        z.regX = w.width / 2;
        z.regY = w.height / 2;
        m.addChild(z);
        r = new CTLText(m, 0, 0, 100, l, 30, "left", "#fff", PRIMARY_FONT, 1, 0, 0, "0", !0, !0, !1, !1)
    };
    this.unload = function() {
        b.removeChild(k)
    };
    this.highlight = function() {
        p.gotoAndStop("on");
        m.alpha = 1;
        createjs.Tween.get(n.getText(), {
            override: !0,
            loop: !0
        }).to({
            alpha: 0
        }, 500, createjs.Ease.cubicIn).to({
            alpha: 1
        }, 500, createjs.Ease.cubicOut).wait(500)
    };
    this.enable = function() {
        p.gotoAndStop("on");
        n.setAlpha(1);
        m.alpha = 1;
        createjs.Tween.removeTweens(n.getText())
    };
    this.disable = function() {
        p.gotoAndStop("off");
        n.setAlpha(1);
        m.alpha = .15;
        createjs.Tween.removeTweens(n.getText())
    };
    this.setScore = function(w) {
        r.refreshText(w)
    };
    this.setName = function(w) {
        n.refreshText(w)
    };
    this.setPosition = function(w, v, B) {
        k.x = w;
        k.y = v;
        switch (B) {
            case BOTTOM:
                this._setBottom();
                break;
            case TOP:
                this._setTop();
                break;
            case LEFT:
                this._setLeft();
                break;
            case RIGHT:
                this._setRight()
        }
    };
    this._setBottom = function() {
        this._setNormalDir();
        k.rotation = 0
    };
    this._setTop =
        function() {
            this._setInverseDir();
            k.rotation = 0
        };
    this._setLeft = function() {
        this._setNormalDir();
        k.rotation = 90
    };
    this._setRight = function() {
        this._setInverseDir();
        k.rotation = 90
    };
    this._setNormalDir = function() {
        n.setAlign("left");
        n.setPos(-g / 2 + f, -l);
        z.x = g / 2 - f - z.getBounds().width / 2;
        z.y = n.getY() + l / 2 - 2;
        r.setAlign("right");
        r.setPos(z.x - z.getBounds().width / 2 - 2, n.getY())
    };
    this._setInverseDir = function() {
        n.setAlign("right");
        n.setPos(g / 2 - f, 4);
        z.x = -g / 2 + f + z.getBounds().width / 2;
        z.y = n.getY() + l / 2 - 2;
        r.setAlign("left");
        r.setPos(z.x +
            z.getBounds().width / 2 + 2, n.getY())
    };
    this.getTextScorePos = function() {
        return {
            x: k.x + r.getX(),
            y: k.y + r.getY()
        }
    };
    this.setNameColor = function(w) {
        n.setColor(w)
    };
    this._init(a, d, b, e)
}

function CInfoLabel(a, d, b) {
    var e, c;
    this._init = function(f, g, h) {
        e = new createjs.Container;
        e.x = f;
        e.y = g;
        h.addChild(e);
        f = s_oSpriteLibrary.getSprite("info_label");
        g = createBitmap(f);
        g.regX = f.width / 2;
        g.regY = f.height / 2;
        e.addChild(g);
        f = f.width - 20;
        c = new CTLText(e, -(f / 2), -40, f, 80, 30, "center", "#fff", PRIMARY_FONT, 1.2, 0, 0, sprintf(TEXT_PTS_TO_WINNER, 0), !0, !0, !0, !1);
        this.pulseAnimation()
    };
    this.setOnTop = function() {
        b.setChildIndex(e, b.numChildren - 1)
    };
    this.setPosition = function(f, g, h) {
        e.x = f;
        e.y = g
    };
    this.setTextScore = function(f) {
        c.refreshText(f)
    };
    this.setVisible = function(f) {
        e.visible = f
    };
    this.pulseAnimation = function() {
        createjs.Tween.get(e, {
            loop: !0
        }).to({
            scaleX: .9,
            scaleY: .9
        }, 850, createjs.Ease.quadOut).to({
            scaleX: 1,
            scaleY: 1
        }, 650, createjs.Ease.quadIn)
    };
    this._init(a, d, b)
}

function CMsgBox(a) {
    var d, b, e, c, f, g, h;
    this._init = function(l) {
        d = [];
        b = [];
        e = new createjs.Shape;
        e.graphics.beginFill("black").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        e.alpha = 0;
        e.on("mousedown", function() {});
        l.addChild(e);
        c = new createjs.Container;
        c.alpha = 0;
        c.visible = !1;
        l.addChild(c);
        l = s_oSpriteLibrary.getSprite("msg_box");
        f = createBitmap(l);
        l = f.getBounds();
        f.regX = l.width / 2;
        f.regY = l.height / 2;
        f.x = CANVAS_WIDTH / 2;
        f.y = CANVAS_HEIGHT / 2;
        c.addChild(f);
        g = new CTLText(c, CANVAS_WIDTH / 2 - 250, CANVAS_HEIGHT / 2 - 50 - 75, 500,
            150, 50, "center", "#fff", PRIMARY_FONT, 1, 0, 0, " ", !0, !0, !0, !1);
        l = s_oSpriteLibrary.getSprite("but_home");
        h = new CGfxButton(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 170, l, c);
        h.addEventListener(ON_MOUSE_DOWN, this._onExit, this)
    };
    this.unload = function() {
        h.unload();
        e.removeAllEventListeners();
        c.removeAllEventListeners();
        a.removeChild(e);
        a.removeChild(c)
    };
    this.addEventListener = function(l, k, m) {
        d[l] = k;
        b[l] = m
    };
    this.show = function(l) {
        playSound("game_over", 1, !1);
        c.visible = !0;
        g.refreshText(l.toUpperCase());
        createjs.Tween.get(e).to({
                alpha: .7
            },
            500);
        createjs.Tween.get(c).to({
            alpha: 1
        }, 500)
    };
    this._onExit = function() {
        d[ON_HOME] && d[ON_HOME].call(b[ON_HOME])
    };
    this.isShown = function() {
        return c.visible
    };
    this._init(a)
};