if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const _imports_0$8 = "/static/UI/beginning.jpg";
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$g = {
    onLoad() {
      setTimeout(() => {
        uni.redirectTo({
          url: "/pages_kaoyan/splash/index",
          animationType: "fade-in",
          animationDuration: 800
        });
      }, 2500);
    }
  };
  function _sfc_render$f(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "boot-container" }, [
      vue.createElementVNode("image", {
        class: "boot-bg",
        src: _imports_0$8,
        mode: "aspectFill"
      }),
      vue.createElementVNode("view", { class: "overlay" }),
      vue.createElementVNode("view", { class: "content" }, [
        vue.createElementVNode("view", { class: "quote-wrapper" }, [
          vue.createElementVNode("text", { class: "quote-en fade-in-up delay-1" }, "Just Do Yourself!")
        ])
      ])
    ]);
  }
  const PagesKaoyanBootIndex = /* @__PURE__ */ _export_sfc(_sfc_main$g, [["render", _sfc_render$f], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/boot/index.vue"]]);
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const IP = "10.89.178.65";
  const API_BASE_URL = `http://${IP}:5000/api`;
  const SERVER_BASE_URL = `http://${IP}:5000`;
  const currentUser = vue.ref(null);
  function checkLogin() {
    const userInfo = uni.getStorageSync("user_info");
    if (userInfo) {
      try {
        currentUser.value = JSON.parse(userInfo);
      } catch (e) {
        formatAppLog("error", "at services/authService.js:12", e);
      }
    }
  }
  function login(username, password, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/auth/login`,
      method: "POST",
      data: {
        username,
        password
      },
      success: (res) => {
        if (res.statusCode == 200) {
          const data = res.data;
          const user = data.user;
          currentUser.value = user;
          uni.setStorageSync("user_id", user.id);
          uni.setStorageSync("user_info", JSON.stringify(user));
          if (success)
            success(user);
        } else {
          if (fail)
            fail("Login failed");
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function register(username, password, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/auth/register`,
      method: "POST",
      data: {
        username,
        password
      },
      success: (res) => {
        if (res.statusCode == 201) {
          const data = res.data;
          const user = data.user;
          currentUser.value = user;
          uni.setStorageSync("user_id", user.id);
          uni.setStorageSync("user_info", JSON.stringify(user));
          if (success)
            success(user);
        } else {
          const data = res.data;
          const errMsg = data.error || "Register failed";
          if (fail)
            fail(errMsg);
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function updateProfile(userId, data, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/auth/profile/${userId}`,
      method: "PUT",
      data,
      success: (res) => {
        if (res.statusCode == 200) {
          const resData = res.data;
          const user = resData.user;
          currentUser.value = user;
          uni.setStorageSync("user_info", JSON.stringify(user));
          if (success)
            success(user);
        } else {
          const errorMsg = res.data.error || "Update failed";
          if (fail)
            fail(errorMsg);
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function uploadAvatar(filePath, success, fail) {
    if (!currentUser.value)
      return;
    uni.uploadFile({
      url: `${API_BASE_URL}/auth/avatar/${currentUser.value.id}`,
      filePath,
      name: "file",
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const resData = JSON.parse(res.data);
            const user = resData.user;
            currentUser.value = user;
            uni.setStorageSync("user_info", JSON.stringify(user));
            if (success)
              success(user);
          } catch (e) {
            formatAppLog("error", "at services/authService.js:110", "JSON Parse error", e);
            if (fail)
              fail("Invalid server response");
          }
        } else if (res.statusCode === 304) {
          formatAppLog("log", "at services/authService.js:116", "Upload returned 304 Not Modified");
          if (success)
            success(currentUser.value);
        } else {
          formatAppLog("log", "at services/authService.js:119", "Upload failed details:", res);
          if (fail)
            fail(`Upload failed: ${res.statusCode}`);
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function logout() {
    currentUser.value = null;
    uni.removeStorageSync("user_id");
    uni.removeStorageSync("user_info");
    uni.reLaunch({
      url: "/pages_kaoyan/launch/index"
    });
  }
  const _imports_0$7 = "/static/UI/angry.png";
  const _sfc_main$f = {
    data() {
      return {
        progress: 0,
        timer: null
      };
    },
    onLoad() {
      this.startLoading();
      checkLogin();
    },
    methods: {
      startLoading() {
        let p = 0;
        this.timer = setInterval(() => {
          let increment = Math.random() * 5 + 1;
          if (p > 80)
            increment = 0.5;
          p += increment;
          if (p >= 100) {
            p = 100;
            clearInterval(this.timer);
            this.finishLoading();
          }
          this.progress = Math.floor(p);
        }, 50);
      },
      finishLoading() {
        setTimeout(() => {
          if (currentUser.value != null) {
            uni.switchTab({
              url: "/pages_kaoyan/home/index",
              fail: () => uni.redirectTo({ url: "/pages_kaoyan/home/index" })
            });
          } else {
            uni.redirectTo({ url: "/pages_kaoyan/launch/index" });
          }
        }, 500);
      }
    }
  };
  function _sfc_render$e(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "particle p1" }),
      vue.createElementVNode("view", { class: "particle p2" }),
      vue.createElementVNode("view", { class: "particle p3" }),
      vue.createElementVNode("view", { class: "content-wrapper" }, [
        vue.createElementVNode("view", { class: "logo-container" }, [
          vue.createElementVNode("image", {
            src: _imports_0$7,
            class: "logo-emoji"
          }),
          vue.createElementVNode("text", { class: "logo-text" }, "你的搭子来咯")
        ]),
        vue.createElementVNode("text", { class: "loading-status" }, "正在连接考研宇宙..."),
        vue.createElementVNode("view", { class: "progress-container" }, [
          vue.createElementVNode("view", { class: "progress-track" }, [
            vue.createElementVNode(
              "view",
              {
                class: "progress-fill",
                style: vue.normalizeStyle({ width: $data.progress + "%" })
              },
              [
                vue.createElementVNode("view", { class: "progress-glow" })
              ],
              4
              /* STYLE */
            )
          ]),
          vue.createElementVNode(
            "text",
            { class: "progress-num" },
            vue.toDisplayString($data.progress) + "%",
            1
            /* TEXT */
          )
        ])
      ])
    ]);
  }
  const PagesKaoyanSplashIndex = /* @__PURE__ */ _export_sfc(_sfc_main$f, [["render", _sfc_render$e], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/splash/index.vue"]]);
  const _imports_0$6 = "/static/UI/smile.png";
  const _imports_1$5 = "/static/UI/icon/user.png";
  const _imports_2$5 = "/static/UI/icon/password.png";
  const _sfc_main$e = {
    data() {
      return {
        isLogin: true,
        username: "",
        password: "",
        confirmPassword: "",
        showPassword: false,
        showConfirmPassword: false,
        hasShownPasswordTip: false,
        isLoginSuccess: false
        // Controls green border on login success
      };
    },
    computed: {
      // Real-time validation for registration
      isPasswordValid() {
        if (this.isLogin)
          return false;
        return this.password.length >= 8 && /^(?=.*[A-Za-z])(?=.*\d).+$/.test(this.password);
      },
      isConfirmValid() {
        if (this.isLogin)
          return false;
        return this.isPasswordValid && this.confirmPassword === this.password && this.confirmPassword !== "";
      }
    },
    methods: {
      switchMode(loginMode) {
        this.isLogin = loginMode;
        this.password = "";
        this.confirmPassword = "";
        this.hasShownPasswordTip = false;
        this.isLoginSuccess = false;
      },
      handlePasswordFocus() {
        if (!this.isLogin && !this.hasShownPasswordTip) {
          uni.showToast({ title: "密码需8位以上且含数字和字母组合", icon: "none", duration: 3e3 });
          this.hasShownPasswordTip = true;
        }
      },
      handleSubmit() {
        if (this.username.trim() == "") {
          uni.showToast({ title: "请输入账号密码，拜托~", icon: "none" });
          return;
        }
        if (this.password == "") {
          uni.showToast({ title: "密码别忘了输！！！", icon: "none" });
          return;
        }
        if (!this.isLogin) {
          if (!this.isPasswordValid) {
            uni.showToast({ title: "密码格式不正确", icon: "none" });
            return;
          }
          if (this.confirmPassword == "") {
            uni.showToast({ title: "请再次确认密码", icon: "none" });
            return;
          }
          if (this.password !== this.confirmPassword) {
            uni.showToast({ title: "der啊~两次密码输入不一致！！!", icon: "none" });
            return;
          }
          this.doRegister();
        } else {
          this.doLogin();
        }
      },
      doLogin() {
        uni.showLoading({ title: "正在开门..." });
        login(this.username, this.password, (user) => {
          uni.hideLoading();
          this.isLoginSuccess = true;
          setTimeout(() => {
            uni.showToast({ title: "欢迎回来！" });
            this.redirectHome();
          }, 1e3);
        }, (msg) => {
          uni.hideLoading();
          uni.showToast({ title: "账号或密码错误", icon: "none" });
        });
      },
      doRegister() {
        uni.showLoading({ title: "正在办理入学..." });
        register(this.username, this.password, (user) => {
          uni.hideLoading();
          this.isLoginSuccess = true;
          setTimeout(() => {
            uni.showToast({ title: "注册成功啦！" });
            this.redirectHome();
          }, 1e3);
        }, (msg) => {
          uni.hideLoading();
          uni.showToast({ title: msg, icon: "none" });
        });
      },
      redirectHome() {
        setTimeout(() => {
          const homeUrl = "/pages_kaoyan/home/index";
          uni.switchTab({
            url: homeUrl,
            fail: () => {
              uni.redirectTo({ url: homeUrl });
            }
          });
        }, 500);
      }
    }
  };
  function _sfc_render$d(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "bg-shape shape-1" }),
      vue.createElementVNode("view", { class: "bg-shape shape-2" }),
      vue.createElementVNode("view", { class: "bg-shape shape-3" }),
      vue.createElementVNode("view", { class: "glass-card" }, [
        vue.createElementVNode("view", { class: "logo-area" }, [
          vue.createElementVNode("image", {
            src: _imports_0$6,
            class: "logo-emoji"
          }),
          vue.createElementVNode("view", { class: "text-group" }, [
            vue.createElementVNode("text", { class: "app-name" }, "考研助手"),
            vue.createElementVNode("text", { class: "slogan" }, "一战成硕 · 未来可期")
          ])
        ]),
        vue.createElementVNode("view", { class: "toggle-wrapper" }, [
          vue.createElementVNode("view", { class: "toggle-bg" }),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["toggle-slider", { "slide-right": !$data.isLogin }])
            },
            null,
            2
            /* CLASS */
          ),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["toggle-text", { active: $data.isLogin }]),
              onClick: _cache[0] || (_cache[0] = ($event) => $options.switchMode(true))
            },
            "登录",
            2
            /* CLASS */
          ),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["toggle-text", { active: !$data.isLogin }]),
              onClick: _cache[1] || (_cache[1] = ($event) => $options.switchMode(false))
            },
            "注册",
            2
            /* CLASS */
          )
        ]),
        vue.createElementVNode("view", { class: "form-area" }, [
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["input-group", { "valid-border": $data.isLoginSuccess }])
            },
            [
              vue.createElementVNode("image", {
                src: _imports_1$5,
                class: "input-icon-left"
              }),
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "input-field",
                  placeholder: "用户名/账号",
                  "placeholder-class": "placeholder-style",
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.username = $event)
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.username]
              ])
            ],
            2
            /* CLASS */
          ),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["input-group", { "valid-border": $data.isLoginSuccess || !$data.isLogin && $options.isPasswordValid }])
            },
            [
              vue.createElementVNode("image", {
                src: _imports_2$5,
                class: "input-icon-left"
              }),
              vue.withDirectives(vue.createElementVNode("input", {
                class: "input-field",
                placeholder: "请输入密码",
                password: !$data.showPassword,
                "placeholder-class": "placeholder-style",
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $data.password = $event),
                onFocus: _cache[4] || (_cache[4] = (...args) => $options.handlePasswordFocus && $options.handlePasswordFocus(...args))
              }, null, 40, ["password"]), [
                [vue.vModelText, $data.password]
              ]),
              vue.createElementVNode("view", {
                class: "eye-btn",
                onClick: _cache[5] || (_cache[5] = ($event) => $data.showPassword = !$data.showPassword)
              }, [
                vue.createElementVNode("image", {
                  src: $data.showPassword ? "/static/UI/icon/open_eyes.png" : "/static/UI/icon/close_eyes.png",
                  class: "eye-icon"
                }, null, 8, ["src"])
              ])
            ],
            2
            /* CLASS */
          ),
          !$data.isLogin ? (vue.openBlock(), vue.createElementBlock(
            "view",
            {
              key: 0,
              class: vue.normalizeClass(["input-group", { "fade-in": !$data.isLogin, "valid-border": $options.isConfirmValid }])
            },
            [
              vue.createElementVNode("image", {
                src: _imports_2$5,
                class: "input-icon-left"
              }),
              vue.withDirectives(vue.createElementVNode("input", {
                class: "input-field",
                placeholder: "请再次确认密码",
                password: !$data.showConfirmPassword,
                "placeholder-class": "placeholder-style",
                "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => $data.confirmPassword = $event)
              }, null, 8, ["password"]), [
                [vue.vModelText, $data.confirmPassword]
              ]),
              vue.createElementVNode("view", {
                class: "eye-btn",
                onClick: _cache[7] || (_cache[7] = ($event) => $data.showConfirmPassword = !$data.showConfirmPassword)
              }, [
                vue.createElementVNode("image", {
                  src: $data.showConfirmPassword ? "/static/UI/icon/open_eyes.png" : "/static/UI/icon/close_eyes.png",
                  class: "eye-icon"
                }, null, 8, ["src"])
              ])
            ],
            2
            /* CLASS */
          )) : vue.createCommentVNode("v-if", true),
          vue.createElementVNode("button", {
            class: "submit-btn",
            "hover-class": "btn-hover",
            onClick: _cache[8] || (_cache[8] = (...args) => $options.handleSubmit && $options.handleSubmit(...args))
          }, [
            vue.createElementVNode(
              "text",
              { class: "btn-text" },
              vue.toDisplayString($data.isLogin ? "进入自习室" : "加入考研圈"),
              1
              /* TEXT */
            ),
            vue.createElementVNode("view", { class: "btn-glow" })
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "footer-decoration" }, [
        vue.createElementVNode("text", { class: "footer-text shimmer-text" }, "✨ 生而无畏，战至终章 ✨")
      ])
    ]);
  }
  const PagesKaoyanLaunchIndex = /* @__PURE__ */ _export_sfc(_sfc_main$e, [["render", _sfc_render$d], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/launch/index.vue"]]);
  const _imports_0$5 = "/static/UI/qute.png";
  const _imports_1$4 = "/static/UI/icon/search.png";
  const _imports_2$4 = "/static/UI/icon/note.png";
  const _imports_2$3 = "/static/UI/icon/remind.png";
  const _imports_4$1 = "/static/UI/icon/cycle.png";
  const _sfc_main$d = {
    data() {
      return {
        user: null,
        daysRemaining: "...",
        serverBase: SERVER_BASE_URL,
        // CUSTOMIZE YOUR BANNER IMAGES HERE
        banners: [
          "/static/UI/1.jpg",
          // Replace with your image URLs
          "/static/UI/2.jpg",
          "/static/UI/3.jpg",
          "/static/UI/4.jpg",
          "/static/UI/5.jpg",
          "/static/UI/6.jpg"
        ]
      };
    },
    onShow() {
      checkLogin();
      this.user = currentUser.value;
      this.calculateDays();
    },
    methods: {
      calculateDays() {
        if (this.user && this.user.exam_year) {
          const targetDate = new Date(this.user.exam_year, 11, 20);
          const now = /* @__PURE__ */ new Date();
          targetDate.setHours(0, 0, 0, 0);
          now.setHours(0, 0, 0, 0);
          const diffTime = targetDate - now;
          const diffDays = Math.ceil(diffTime / (1e3 * 60 * 60 * 24));
          if (diffDays > 0) {
            this.daysRemaining = `DAY ${diffDays}`;
          } else if (diffDays === 0) {
            this.daysRemaining = "今天!";
          } else {
            this.daysRemaining = "已结束";
          }
        } else {
          this.daysRemaining = "待设置";
        }
      },
      getAvatarUrl(avatarPath) {
        if (!avatarPath)
          return "";
        if (avatarPath.startsWith("blob:") || avatarPath.startsWith("file:")) {
          return avatarPath;
        }
        if (avatarPath.startsWith("http")) {
          return avatarPath;
        }
        return this.serverBase + avatarPath;
      },
      goToNote() {
        uni.navigateTo({ url: "/pages_kaoyan/note/index" });
      },
      goToReminder() {
        uni.navigateTo({ url: "/pages_kaoyan/reminder/index" });
      },
      goToSocial() {
        uni.switchTab({ url: "/pages_kaoyan/social/index" });
      },
      startOCR() {
        uni.showActionSheet({
          itemList: ["拍照", "从相册选择"],
          success: (res) => {
            const sourceType = res.tapIndex === 0 ? ["camera"] : ["album"];
            uni.chooseImage({
              count: 1,
              sourceType,
              success: (imageRes) => {
                const tempFilePath = imageRes.tempFilePaths[0];
                uni.showLoading({ title: "正在识别中...", mask: true });
                uni.uploadFile({
                  url: `${this.serverBase}/api/ocr/recognize`,
                  filePath: tempFilePath,
                  name: "image",
                  success: (uploadRes) => {
                    uni.hideLoading();
                    try {
                      const data = JSON.parse(uploadRes.data);
                      if (uploadRes.statusCode === 200 && data.text) {
                        uni.navigateTo({
                          url: `/pages_kaoyan/note/edit?content=${encodeURIComponent(data.text)}&from=ocr`
                        });
                      } else {
                        uni.showToast({ title: "识别失败: " + (data.error || "未知错误"), icon: "none" });
                      }
                    } catch (e) {
                      uni.showToast({ title: "解析结果失败", icon: "none" });
                    }
                  },
                  fail: (err) => {
                    uni.hideLoading();
                    uni.showToast({ title: "网络请求失败", icon: "none" });
                  }
                });
              }
            });
          }
        });
      }
    }
  };
  function _sfc_render$c(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("scroll-view", {
      class: "page-container",
      "scroll-y": "true"
    }, [
      vue.createElementVNode("swiper", {
        class: "banner-swiper",
        circular: "",
        "indicator-dots": "",
        autoplay: "",
        interval: 4e3,
        duration: 500
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.banners, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("swiper-item", { key: index }, [
              vue.createElementVNode("image", {
                class: "banner-image",
                src: item,
                mode: "aspectFill"
              }, null, 8, ["src"])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "content-wrapper" }, [
        vue.createElementVNode("view", { class: "member-card" }, [
          vue.createElementVNode("view", { class: "member-left" }, [
            vue.createElementVNode("view", { class: "member-avatar" }, [
              $data.user != null && $data.user.avatar != null ? (vue.openBlock(), vue.createElementBlock("image", {
                key: 0,
                class: "avatar-img",
                src: $options.getAvatarUrl($data.user.avatar),
                mode: "aspectFill"
              }, null, 8, ["src"])) : (vue.openBlock(), vue.createElementBlock(
                "text",
                {
                  key: 1,
                  class: "member-avatar-text"
                },
                vue.toDisplayString($data.user != null && $data.user.nickname != null && $data.user.nickname.length > 0 ? $data.user.nickname.substring(0, 1) : "U"),
                1
                /* TEXT */
              ))
            ]),
            vue.createElementVNode("view", { class: "member-info" }, [
              vue.createElementVNode("view", { class: "member-title-row" }, [
                vue.createElementVNode(
                  "text",
                  { class: "member-title" },
                  "嗨, " + vue.toDisplayString($data.user != null && $data.user.nickname != null ? $data.user.nickname : "研友"),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("text", { class: "member-subtitle" }, "星光不问赶路人，时光不负有心人。")
            ])
          ]),
          vue.createElementVNode("view", { class: "member-right" }, [
            vue.createElementVNode("view", { class: "coin-icon-box" }, [
              $data.user && $data.user.exam_year ? (vue.openBlock(), vue.createElementBlock("text", {
                key: 0,
                class: "coin-text"
              }, [
                vue.createTextVNode("距"),
                vue.createElementVNode(
                  "text",
                  { class: "highlight-year" },
                  vue.toDisplayString($data.user.exam_year),
                  1
                  /* TEXT */
                ),
                vue.createTextVNode("考研")
              ])) : (vue.openBlock(), vue.createElementBlock("text", {
                key: 1,
                class: "coin-text"
              }, "备考倒计时"))
            ]),
            vue.createElementVNode(
              "text",
              { class: "coin-value" },
              vue.toDisplayString($data.daysRemaining),
              1
              /* TEXT */
            )
          ])
        ]),
        vue.createElementVNode("view", {
          class: "order-card",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.startOCR && $options.startOCR(...args))
        }, [
          vue.createElementVNode("view", { class: "order-left" }, [
            vue.createElementVNode("image", {
              src: _imports_0$5,
              class: "order-img-icon"
            }),
            vue.createElementVNode("view", { class: "order-text-box" }, [
              vue.createElementVNode("text", { class: "order-title" }, "拍照取字"),
              vue.createElementVNode("text", { class: "order-subtitle" }, "高效识别，存为笔记")
            ])
          ]),
          vue.createElementVNode("view", { class: "order-right-btn" }, [
            vue.createElementVNode("image", {
              class: "arrow-right",
              src: _imports_1$4,
              mode: ""
            })
          ])
        ]),
        vue.createElementVNode("view", { class: "bottom-grid" }, [
          vue.createElementVNode("view", {
            class: "grid-item",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.goToNote && $options.goToNote(...args))
          }, [
            vue.createElementVNode("text", { class: "grid-title" }, "知识笔记"),
            vue.createElementVNode("text", { class: "grid-desc" }, "记录重点"),
            vue.createElementVNode("image", {
              src: _imports_2$4,
              class: "grid-icon"
            })
          ]),
          vue.createElementVNode("view", {
            class: "grid-item",
            onClick: _cache[2] || (_cache[2] = (...args) => $options.goToReminder && $options.goToReminder(...args))
          }, [
            vue.createElementVNode("text", { class: "grid-title" }, "易忘提醒"),
            vue.createElementVNode("text", { class: "grid-desc" }, "不再遗忘"),
            vue.createElementVNode("image", {
              src: _imports_2$3,
              class: "grid-icon"
            })
          ]),
          vue.createElementVNode("view", {
            class: "grid-item",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.goToSocial && $options.goToSocial(...args))
          }, [
            vue.createElementVNode("text", { class: "grid-title" }, "考研圈"),
            vue.createElementVNode("text", { class: "grid-desc" }, "研友交流"),
            vue.createElementVNode("image", {
              src: _imports_4$1,
              class: "grid-icon"
            })
          ])
        ])
      ]),
      vue.createElementVNode("view", { style: { "height": "50px" } })
    ]);
  }
  const PagesKaoyanHomeIndex = /* @__PURE__ */ _export_sfc(_sfc_main$d, [["render", _sfc_render$c], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/home/index.vue"]]);
  const noteState = vue.reactive({
    notes: []
  });
  function loadNotes() {
    const user = currentUser.value;
    if (!user) {
      noteState.notes = [];
      return;
    }
    formatAppLog("log", "at services/noteService.js:18", "Loading notes for user:", user.id);
    uni.request({
      url: `${API_BASE_URL}/notes/?user_id=${user.id}`,
      method: "GET",
      success: (res) => {
        formatAppLog("log", "at services/noteService.js:23", "Load notes success", res);
        if (res.statusCode == 200) {
          noteState.notes = res.data;
          formatAppLog("log", "at services/noteService.js:26", "Updated noteState.notes", noteState.notes.length);
        } else {
          formatAppLog("error", "at services/noteService.js:28", "Failed to load notes", res);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/noteService.js:32", "Network error loading notes", err);
      }
    });
  }
  function addNote(note, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/notes/`,
      method: "POST",
      data: note,
      success: (res) => {
        if (res.statusCode == 201) {
          const newNote = res.data;
          noteState.notes.unshift(newNote);
          if (success)
            success();
        } else {
          formatAppLog("error", "at services/noteService.js:48", "Failed to add note", res);
          if (fail)
            fail(`保存失败: ${res.statusCode}`);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/noteService.js:53", "Network error adding note", err);
        if (fail)
          fail("网络错误");
      }
    });
  }
  function updateNote(note, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/notes/${note.id}`,
      method: "PUT",
      data: note,
      success: (res) => {
        if (res.statusCode == 200) {
          const index = noteState.notes.findIndex((n) => n.id == note.id);
          if (index > -1) {
            noteState.notes[index] = res.data;
          }
          if (success)
            success();
        } else {
          formatAppLog("error", "at services/noteService.js:72", "Failed to update note", res);
          if (fail)
            fail(`更新失败: ${res.statusCode}`);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/noteService.js:77", "Network error updating note", err);
        if (fail)
          fail("网络错误");
      }
    });
  }
  function getNote(id) {
    const note = noteState.notes.find((n) => n.id == id);
    return note || null;
  }
  function deleteNote(id) {
    uni.request({
      url: `${API_BASE_URL}/notes/${id}`,
      method: "DELETE",
      success: (res) => {
        if (res.statusCode == 204) {
          const index = noteState.notes.findIndex((n) => n.id == id);
          if (index > -1) {
            noteState.notes.splice(index, 1);
          }
        } else {
          formatAppLog("error", "at services/noteService.js:99", "Failed to delete note", res);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/noteService.js:103", "Network error deleting note", err);
      }
    });
  }
  const _sfc_main$c = {
    data() {
      return {
        noteState,
        keyword: ""
      };
    },
    computed: {
      filteredNotes() {
        let notes = [];
        if (noteState.notes.length > 0) {
          notes = noteState.notes;
        }
        if (this.keyword == "") {
          return notes;
        }
        return notes.filter((note) => {
          return note.title.includes(this.keyword) || note.content.includes(this.keyword);
        });
      }
    },
    onShow() {
      formatAppLog("log", "at pages_kaoyan/note/index.vue:51", "Note Index onShow");
      loadNotes();
    },
    methods: {
      onSearch() {
        formatAppLog("log", "at pages_kaoyan/note/index.vue:56", "Search triggered: " + this.keyword);
      },
      goToDetail(id) {
        uni.navigateTo({ url: `/pages_kaoyan/note/detail?id=${id}` });
      },
      addNote() {
        uni.navigateTo({ url: "/pages_kaoyan/note/edit" });
      }
    }
  };
  function _sfc_render$b(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "search-bar" }, [
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "search-input",
            placeholder: "搜索笔记...",
            "confirm-type": "search",
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $data.keyword = $event),
            onConfirm: _cache[1] || (_cache[1] = (...args) => $options.onSearch && $options.onSearch(...args)),
            onInput: _cache[2] || (_cache[2] = (...args) => $options.onSearch && $options.onSearch(...args))
          },
          null,
          544
          /* NEED_HYDRATION, NEED_PATCH */
        ), [
          [vue.vModelText, $data.keyword]
        ])
      ]),
      vue.createElementVNode("scroll-view", {
        class: "note-list",
        "scroll-y": "true"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($options.filteredNotes, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "note-card",
              key: item.id,
              onClick: ($event) => $options.goToDetail(item.id)
            }, [
              vue.createElementVNode("view", { class: "note-header" }, [
                vue.createElementVNode(
                  "text",
                  { class: "note-title" },
                  vue.toDisplayString(item.title),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "note-date" },
                  vue.toDisplayString(item.date),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "text",
                { class: "note-desc" },
                vue.toDisplayString(item.desc),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "note-tags" }, [
                vue.createElementVNode(
                  "text",
                  { class: "tag" },
                  vue.toDisplayString(item.category),
                  1
                  /* TEXT */
                )
              ])
            ], 8, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", {
        class: "fab",
        onClick: _cache[3] || (_cache[3] = (...args) => $options.addNote && $options.addNote(...args))
      }, [
        vue.createElementVNode("text", { class: "fab-icon" }, "+")
      ])
    ]);
  }
  const PagesKaoyanNoteIndex = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["render", _sfc_render$b], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/note/index.vue"]]);
  const _imports_0$4 = "/static/UI/icon/comeback.png";
  const _imports_1$3 = "/static/UI/icon/yes.png";
  const _imports_2$2 = "/static/UI/icon/picture.png";
  const _sfc_main$b = {
    data() {
      return {
        statusBarHeight: 20,
        currentId: 0,
        title: "",
        content: "",
        category: "未分类",
        customCategory: "",
        categories: ["未分类", "政治", "英语", "数学", "专业课", "自定义"],
        serverBase: SERVER_BASE_URL
      };
    },
    onLoad(options) {
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
        this.statusBarHeight = sysInfo.statusBarHeight;
      }
      if (options.id != null) {
        this.currentId = parseInt(options.id);
        const note = getNote(this.currentId);
        if (note != null) {
          this.title = note.title;
          this.content = note.content;
          if (this.categories.includes(note.category)) {
            this.category = note.category;
          } else {
            this.category = "自定义";
            this.customCategory = note.category;
          }
        }
      }
      if (options.content != null) {
        let decoded = decodeURIComponent(options.content);
        decoded = decoded.replace(/\n/g, "\n\n");
        this.content = decoded;
      }
      if (options.from === "ocr") {
        if (!this.title) {
          this.title = "OCR识别笔记";
        }
      }
    },
    methods: {
      goBack() {
        uni.navigateBack();
      },
      onCategoryChange(e) {
        const index = parseInt(e.detail.value);
        this.category = this.categories[index];
      },
      insertImage() {
        uni.chooseImage({
          count: 1,
          success: (res) => {
            const tempFilePath = res.tempFilePaths[0];
            uni.showLoading({ title: "上传中..." });
            uni.uploadFile({
              url: `${this.serverBase}/api/notes/upload_image`,
              filePath: tempFilePath,
              name: "file",
              success: (uploadRes) => {
                uni.hideLoading();
                try {
                  const data = JSON.parse(uploadRes.data);
                  if (uploadRes.statusCode === 200 && data.url) {
                    const imgMd = `
![图片](${this.serverBase}${data.url})
`;
                    this.content += imgMd;
                  } else {
                    uni.showToast({ title: "上传失败", icon: "none" });
                  }
                } catch (e) {
                  uni.showToast({ title: "解析失败", icon: "none" });
                }
              },
              fail: () => {
                uni.hideLoading();
                uni.showToast({ title: "网络错误", icon: "none" });
              }
            });
          }
        });
      },
      save() {
        if (this.title == "" && this.content == "") {
          uni.showToast({ title: "内容不能为空", icon: "none" });
          return;
        }
        if (currentUser.value == null) {
          uni.showModal({
            title: "未登录",
            content: "请先登录后再保存笔记",
            showCancel: false,
            success: () => {
              uni.reLaunch({ url: "/pages_kaoyan/launch/index" });
            }
          });
          return;
        }
        const user = currentUser.value;
        let finalCategory = this.category;
        if (this.category === "自定义") {
          finalCategory = this.customCategory || "未分类";
        }
        const now = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
        const note = {
          id: this.currentId > 0 ? this.currentId : Date.now(),
          user_id: user.id || 0,
          title: this.title,
          content: this.content,
          desc: this.content.substring(0, 30).replace("\n", " ") + "...",
          date: now,
          category: finalCategory
        };
        const callback = () => {
          uni.showToast({ title: "保存成功" });
          setTimeout(() => {
            uni.navigateBack();
          }, 1e3);
        };
        const errCallback = (msg) => {
          uni.showToast({ title: msg, icon: "none" });
        };
        if (this.currentId > 0) {
          updateNote(note, callback, errCallback);
        } else {
          addNote(note, callback, errCallback);
        }
      }
    }
  };
  function _sfc_render$a(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode(
        "view",
        {
          class: "custom-navbar",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 10 + "px" })
        },
        [
          vue.createElementVNode("view", {
            class: "nav-left",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
          }, [
            vue.createElementVNode("image", {
              src: _imports_0$4,
              class: "nav-icon"
            })
          ]),
          vue.createElementVNode("view", { class: "nav-center" }, [
            vue.createElementVNode("text", { class: "nav-title" }, "编辑笔记")
          ]),
          vue.createElementVNode("view", {
            class: "nav-right",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.save && $options.save(...args))
          }, [
            vue.createElementVNode("image", {
              src: _imports_1$3,
              class: "nav-icon"
            })
          ])
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode("view", { class: "content-body" }, [
        vue.createElementVNode("view", { class: "header-section" }, [
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "title-input",
              placeholder: "请输入标题",
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.title = $event)
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $data.title]
          ]),
          vue.createElementVNode("view", { class: "meta-row" }, [
            vue.createElementVNode("view", { class: "category-group" }, [
              vue.createElementVNode("text", { class: "label" }, "分类："),
              vue.createElementVNode("picker", {
                class: "category-picker",
                mode: "selector",
                range: $data.categories,
                onChange: _cache[3] || (_cache[3] = (...args) => $options.onCategoryChange && $options.onCategoryChange(...args))
              }, [
                vue.createElementVNode(
                  "view",
                  { class: "picker-label" },
                  vue.toDisplayString($data.category),
                  1
                  /* TEXT */
                )
              ], 40, ["range"])
            ]),
            vue.createElementVNode("view", {
              class: "tool-item",
              onClick: _cache[4] || (_cache[4] = (...args) => $options.insertImage && $options.insertImage(...args))
            }, [
              vue.createElementVNode("image", {
                src: _imports_2$2,
                class: "tool-icon"
              }),
              vue.createElementVNode("text", { class: "tool-text" }, "插入图片")
            ])
          ]),
          $data.category === "自定义" ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "custom-cat-row"
          }, [
            vue.withDirectives(vue.createElementVNode(
              "input",
              {
                class: "custom-cat-input",
                placeholder: "自定义你的分类叭~",
                "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => $data.customCategory = $event)
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vue.vModelText, $data.customCategory]
            ])
          ])) : vue.createCommentVNode("v-if", true)
        ]),
        vue.withDirectives(vue.createElementVNode(
          "textarea",
          {
            class: "content-input",
            placeholder: "靓仔开始记录O(∩_∩)O~",
            "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => $data.content = $event),
            maxlength: "-1"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.content]
        ])
      ])
    ]);
  }
  const PagesKaoyanNoteEdit = /* @__PURE__ */ _export_sfc(_sfc_main$b, [["render", _sfc_render$a], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/note/edit.vue"]]);
  const _sfc_main$a = {
    data() {
      return {
        statusBarHeight: 20,
        noteId: null,
        note: null,
        pages: [],
        // Split content pages
        isDownloading: false,
        serverBase: SERVER_BASE_URL
      };
    },
    onLoad(options) {
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
        this.statusBarHeight = sysInfo.statusBarHeight;
      }
      if (options.id) {
        this.noteId = parseInt(options.id);
        this.note = getNote(this.noteId);
        this.paginateContent();
      }
    },
    methods: {
      paginateContent() {
        if (!this.note || !this.note.content) {
          this.pages = [""];
          return;
        }
        const MAX_LINES_PER_PAGE = 35;
        const CHARS_PER_LINE = 40;
        const lines = this.note.content.split("\n");
        let currentPageContent = "";
        let currentLineCount = 0;
        const pages = [];
        lines.forEach((line) => {
          const visualLines = Math.ceil((line.length || 1) / CHARS_PER_LINE);
          if (currentLineCount + visualLines > MAX_LINES_PER_PAGE) {
            pages.push(currentPageContent);
            currentPageContent = line + "\n";
            currentLineCount = visualLines;
          } else {
            currentPageContent += line + "\n";
            currentLineCount += visualLines;
          }
        });
        if (currentPageContent) {
          pages.push(currentPageContent);
        }
        this.pages = pages;
      },
      goBack() {
        uni.navigateBack();
      },
      downloadPDF() {
        if (!this.noteId || this.isDownloading)
          return;
        this.isDownloading = true;
        uni.showLoading({ title: "正在生成PDF..." });
        const downloadUrl = `${this.serverBase}/api/notes/${this.noteId}/export`;
        uni.downloadFile({
          url: downloadUrl,
          success: (res) => {
            uni.hideLoading();
            this.isDownloading = false;
            if (res.statusCode === 200) {
              const tempFilePath = res.tempFilePath;
              uni.saveFile({
                tempFilePath,
                success: (saveRes) => {
                  uni.showModal({
                    title: "下载成功",
                    content: `文件已保存至: ${saveRes.savedFilePath}`,
                    showCancel: false,
                    confirmText: "打开查看",
                    success: (modalRes) => {
                      if (modalRes.confirm) {
                        uni.openDocument({
                          filePath: saveRes.savedFilePath,
                          fileType: "pdf"
                        });
                      }
                    }
                  });
                },
                fail: () => {
                  uni.openDocument({
                    filePath: tempFilePath,
                    fileType: "pdf",
                    success: () => formatAppLog("log", "at pages_kaoyan/note/export.vue:167", "Opened temp file"),
                    fail: (e) => uni.showToast({ title: "打开失败", icon: "none" })
                  });
                }
              });
            } else {
              uni.showToast({ title: "生成失败", icon: "none" });
            }
          },
          fail: () => {
            uni.hideLoading();
            this.isDownloading = false;
            uni.showToast({ title: "网络错误", icon: "none" });
          }
        });
      }
    }
  };
  function _sfc_render$9(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode(
        "view",
        {
          class: "custom-navbar",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 10 + "px" })
        },
        [
          vue.createElementVNode("view", {
            class: "nav-left",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
          }, [
            vue.createElementVNode("text", { class: "nav-icon" }, "←")
          ]),
          vue.createElementVNode("view", { class: "nav-center" }, [
            vue.createElementVNode("text", { class: "nav-title" }, "导出预览")
          ]),
          vue.createElementVNode("view", { class: "nav-right" })
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode("view", { class: "preview-area" }, [
        vue.createElementVNode("view", { class: "a4-container" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.pages, (page, pIndex) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                key: pIndex,
                class: "a4-paper-wrapper"
              }, [
                vue.createElementVNode("view", { class: "a4-paper" }, [
                  pIndex === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
                    key: 0,
                    class: "paper-header"
                  }, [
                    vue.createElementVNode(
                      "text",
                      { class: "paper-title" },
                      vue.toDisplayString($data.note ? $data.note.title : "加载中..."),
                      1
                      /* TEXT */
                    ),
                    $data.note ? (vue.openBlock(), vue.createElementBlock("view", {
                      key: 0,
                      class: "paper-meta"
                    }, [
                      vue.createElementVNode(
                        "text",
                        null,
                        "Date: " + vue.toDisplayString($data.note.date),
                        1
                        /* TEXT */
                      ),
                      vue.createElementVNode(
                        "text",
                        null,
                        "Category: " + vue.toDisplayString($data.note.category),
                        1
                        /* TEXT */
                      )
                    ])) : vue.createCommentVNode("v-if", true),
                    vue.createElementVNode("view", { class: "paper-line" })
                  ])) : vue.createCommentVNode("v-if", true),
                  vue.createElementVNode("view", { class: "paper-content" }, [
                    vue.createElementVNode(
                      "text",
                      { class: "paper-text" },
                      vue.toDisplayString(page),
                      1
                      /* TEXT */
                    )
                  ]),
                  vue.createElementVNode("view", { class: "page-footer" }, [
                    vue.createElementVNode(
                      "text",
                      { class: "page-num" },
                      "- " + vue.toDisplayString(pIndex + 1) + " -",
                      1
                      /* TEXT */
                    )
                  ])
                ])
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      vue.createElementVNode("view", { class: "footer-action" }, [
        vue.createElementVNode("view", { class: "info-text" }, [
          vue.createElementVNode("text", null, "✓ 格式：PDF (A4)"),
          vue.createElementVNode("text", null, "✓ 大小：自动适配")
        ]),
        vue.createElementVNode("button", {
          class: "download-btn",
          onClick: _cache[1] || (_cache[1] = (...args) => $options.downloadPDF && $options.downloadPDF(...args)),
          disabled: $data.isDownloading
        }, vue.toDisplayString($data.isDownloading ? "生成中..." : "确认下载"), 9, ["disabled"])
      ])
    ]);
  }
  const PagesKaoyanNoteExport = /* @__PURE__ */ _export_sfc(_sfc_main$a, [["render", _sfc_render$9], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/note/export.vue"]]);
  const _imports_1$2 = "/static/UI/icon/more2.png";
  const _imports_2$1 = "/static/UI/icon/download.png";
  const _sfc_main$9 = {
    data() {
      return {
        statusBarHeight: 20,
        note: null,
        parsedContent: []
      };
    },
    onLoad(options) {
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
        this.statusBarHeight = sysInfo.statusBarHeight;
      }
      if (options.id != null) {
        const id = parseInt(options.id);
        this.loadNoteData(id);
      }
    },
    onShow() {
      if (this.note) {
        this.loadNoteData(this.note.id);
      }
    },
    methods: {
      loadNoteData(id) {
        const note = getNote(id);
        if (note) {
          this.note = note;
          this.parseContent(note.content);
        }
      },
      goBack() {
        uni.navigateBack();
      },
      parseContent(content) {
        if (!content) {
          this.parsedContent = [];
          return;
        }
        const lines = content.split("\n");
        const result = [];
        const imgRegex = /!\[(.*?)\]\((.*?)\)/;
        lines.forEach((line) => {
          const match = line.match(imgRegex);
          if (match) {
            result.push({ type: "image", src: match[2] });
          } else {
            result.push({ type: "text", text: line });
          }
        });
        this.parsedContent = result;
      },
      previewImage(url) {
        uni.previewImage({
          urls: [url]
        });
      },
      showMenu() {
        uni.showActionSheet({
          itemList: ["编辑", "删除"],
          itemColor: "#000000",
          success: (res) => {
            if (res.tapIndex === 0) {
              this.goEdit();
            } else if (res.tapIndex === 1) {
              this.doDelete();
            }
          }
        });
      },
      goEdit() {
        if (this.note != null) {
          uni.navigateTo({ url: `/pages_kaoyan/note/edit?id=${this.note.id}` });
        }
      },
      doDelete() {
        if (this.note != null) {
          uni.showModal({
            title: "确认删除",
            content: "确定要删除这条笔记吗？",
            confirmColor: "#ff3b30",
            success: (res) => {
              if (res.confirm) {
                deleteNote(this.note.id);
                uni.navigateBack();
              }
            }
          });
        }
      },
      goExport() {
        if (this.note) {
          uni.navigateTo({ url: `/pages_kaoyan/note/export?id=${this.note.id}` });
        }
      }
    }
  };
  function _sfc_render$8(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode(
        "view",
        {
          class: "custom-navbar",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 10 + "px" })
        },
        [
          vue.createElementVNode("view", {
            class: "nav-left",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
          }, [
            vue.createElementVNode("image", {
              src: _imports_0$4,
              class: "nav-icon"
            })
          ]),
          vue.createElementVNode("view", { class: "nav-center" }, [
            vue.createElementVNode("text", { class: "nav-title" }, "笔记详情")
          ]),
          vue.createElementVNode("view", {
            class: "nav-right",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.showMenu && $options.showMenu(...args))
          }, [
            vue.createElementVNode("image", {
              src: _imports_1$2,
              class: "nav-icon"
            })
          ])
        ],
        4
        /* STYLE */
      ),
      $data.note != null ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "content-body"
      }, [
        vue.createElementVNode(
          "text",
          { class: "title" },
          vue.toDisplayString($data.note.title),
          1
          /* TEXT */
        ),
        vue.createElementVNode("view", { class: "meta-row" }, [
          vue.createElementVNode(
            "text",
            { class: "date" },
            vue.toDisplayString($data.note.date),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "text",
            { class: "category-tag" },
            vue.toDisplayString($data.note.category),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { class: "content-area" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.parsedContent, (block, index) => {
              return vue.openBlock(), vue.createElementBlock(
                vue.Fragment,
                { key: index },
                [
                  block.type === "image" ? (vue.openBlock(), vue.createElementBlock("image", {
                    key: 0,
                    src: block.src,
                    mode: "widthFix",
                    class: "content-image",
                    onClick: ($event) => $options.previewImage(block.src)
                  }, null, 8, ["src", "onClick"])) : (vue.openBlock(), vue.createElementBlock(
                    "text",
                    {
                      key: 1,
                      class: "content-text",
                      space: "nbsp"
                    },
                    vue.toDisplayString(block.text),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "loading"
      }, [
        vue.createElementVNode("text", null, "加载中...")
      ])),
      vue.createElementVNode("view", {
        class: "export-btn",
        onClick: _cache[2] || (_cache[2] = (...args) => $options.goExport && $options.goExport(...args))
      }, [
        vue.createElementVNode("image", {
          src: _imports_2$1,
          class: "export-icon"
        })
      ])
    ]);
  }
  const PagesKaoyanNoteDetail = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["render", _sfc_render$8], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/note/detail.vue"]]);
  const reminderState = vue.reactive({
    reminders: []
  });
  function loadReminders() {
    uni.request({
      url: `${API_BASE_URL}/reminders/`,
      method: "GET",
      success: (res) => {
        if (res.statusCode == 200) {
          reminderState.reminders = res.data;
        } else {
          formatAppLog("error", "at services/reminderService.js:16", "Failed to load reminders", res);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/reminderService.js:20", "Network error loading reminders", err);
      }
    });
  }
  function addReminder(item, successCallback) {
    uni.request({
      url: `${API_BASE_URL}/reminders/`,
      method: "POST",
      data: item,
      success: (res) => {
        if (res.statusCode == 201) {
          const newReminder = res.data;
          reminderState.reminders.unshift(newReminder);
          if (successCallback)
            successCallback();
        } else {
          formatAppLog("error", "at services/reminderService.js:36", "Failed to add reminder", res);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/reminderService.js:40", "Network error adding reminder", err);
      }
    });
  }
  function updateReminder(item, successCallback) {
    uni.request({
      url: `${API_BASE_URL}/reminders/${item.id}`,
      method: "PUT",
      data: item,
      success: (res) => {
        if (res.statusCode == 200) {
          const updatedReminder = res.data;
          const index = reminderState.reminders.findIndex((r) => r.id == item.id);
          if (index > -1) {
            reminderState.reminders[index] = updatedReminder;
          }
          if (successCallback)
            successCallback();
        } else {
          formatAppLog("error", "at services/reminderService.js:59", "Failed to update reminder", res);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/reminderService.js:63", "Network error updating reminder", err);
      }
    });
  }
  function toggleReminder(id) {
    uni.request({
      url: `${API_BASE_URL}/reminders/${id}/toggle`,
      method: "PATCH",
      success: (res) => {
        if (res.statusCode == 200) {
          const updatedReminder = res.data;
          const index = reminderState.reminders.findIndex((r) => r.id == id);
          if (index > -1) {
            reminderState.reminders[index] = updatedReminder;
          }
        } else {
          formatAppLog("error", "at services/reminderService.js:80", "Failed to toggle reminder", res);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/reminderService.js:84", "Network error toggling reminder", err);
      }
    });
  }
  function deleteReminder(id) {
    uni.request({
      url: `${API_BASE_URL}/reminders/${id}`,
      method: "DELETE",
      success: (res) => {
        if (res.statusCode == 204) {
          const index = reminderState.reminders.findIndex((r) => r.id == id);
          if (index > -1) {
            reminderState.reminders.splice(index, 1);
          }
        } else {
          formatAppLog("error", "at services/reminderService.js:100", "Failed to delete reminder", res);
        }
      },
      fail: (err) => {
        formatAppLog("error", "at services/reminderService.js:104", "Network error deleting reminder", err);
      }
    });
  }
  let pollingTimer = null;
  let lastTriggeredTime = "";
  function startReminderService() {
    if (pollingTimer)
      return;
    loadReminders();
    formatAppLog("log", "at services/reminderService.js:119", "Starting global reminder service...");
    pollingTimer = setInterval(() => {
      checkRemindersGlobal();
    }, 1e4);
  }
  function checkRemindersGlobal() {
    if (!reminderState.reminders || reminderState.reminders.length === 0)
      return;
    const now = /* @__PURE__ */ new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const timeStr = `${hours}:${minutes}`;
    if (lastTriggeredTime === timeStr)
      return;
    const reminder = reminderState.reminders.find((r) => {
      if (!r.active)
        return false;
      let rTime = r.time;
      if (rTime.includes(" "))
        rTime = rTime.split(" ")[1];
      return rTime === timeStr;
    });
    if (reminder) {
      formatAppLog("log", "at services/reminderService.js:143", "Global reminder triggered:", reminder.title);
      lastTriggeredTime = timeStr;
      triggerGlobalNotification(reminder);
    }
  }
  function triggerGlobalNotification(reminder) {
    uni.vibrateLong();
    const style = reminder.style || "gentle";
    let content = `该 ${reminder.title} 啦～备考再忙也要照顾好自己！`;
    if (style === "strict")
      content = `警告：${reminder.title} 时间已到！立即执行！`;
    if (style === "humorous")
      content = `嘿！${reminder.title} 啦！再不行动，你的梦想就要离家出走了～`;
    uni.showModal({
      title: "温馨提示",
      content,
      confirmText: "我知道了",
      cancelText: "稍后提醒",
      success: (res) => {
        if (res.confirm) {
          if (reminder.repeat_rule === "once") {
            toggleReminder(reminder.id);
          }
        } else if (res.cancel) {
          uni.showToast({ title: "已推迟提醒", icon: "none" });
        }
      }
    });
  }
  const _sfc_main$8 = {
    data() {
      return {
        reminderState,
        // Notification Simulation
        showNotification: false,
        notificationText: "",
        currentNotificationId: null,
        timer: null,
        lastTriggeredTime: ""
      };
    },
    onShow() {
      loadReminders();
    },
    onHide() {
    },
    onUnload() {
    },
    methods: {
      goToAdd() {
        uni.navigateTo({ url: "/pages_kaoyan/reminder/add" });
      },
      goToEdit(item) {
        uni.navigateTo({ url: `/pages_kaoyan/reminder/add?id=${item.id}` });
      },
      toggle(id) {
        toggleReminder(id);
      },
      showDelete(item) {
        uni.showModal({
          title: "温馨提示",
          content: "确定要删除这条提醒吗？如果想起来了随时可以再添加哦～",
          confirmText: "删除",
          confirmColor: "#FF6B6B",
          cancelText: "点错了",
          success: (res) => {
            if (res.confirm) {
              deleteReminder(item.id);
            }
          }
        });
      },
      fixDatabase() {
        uni.showModal({
          title: "修复数据",
          content: "这将重置提醒功能的数据结构（删除所有现有提醒），用于解决“Failed to add reminder”报错。是否继续？",
          success: (res) => {
            if (res.confirm) {
              uni.showLoading({ title: "修复中..." });
              uni.request({
                url: `${API_BASE_URL}/reminders/debug/reset-schema`,
                method: "POST",
                success: (res2) => {
                  uni.hideLoading();
                  if (res2.statusCode === 200) {
                    uni.showToast({ title: "修复成功，请重试添加", icon: "success" });
                    loadReminders();
                  } else {
                    uni.showToast({ title: "修复失败: " + (res2.data.error || "未知错误"), icon: "none" });
                  }
                },
                fail: (err) => {
                  uni.hideLoading();
                  uni.showToast({ title: "网络错误", icon: "none" });
                  formatAppLog("error", "at pages_kaoyan/reminder/index.vue:152", err);
                }
              });
            }
          }
        });
      },
      // Helpers
      formatTime(timeStr) {
        if (!timeStr)
          return "";
        if (timeStr.includes(" ")) {
          return timeStr.split(" ")[1];
        }
        return timeStr;
      },
      getRepeatText(rule) {
        if (rule === "daily")
          return "每天";
        if (rule.startsWith("weekly"))
          return "每周";
        return "";
      },
      getTags(tagStr) {
        if (!tagStr)
          return [];
        return tagStr.split(",").filter((t) => t);
      },
      // Mock Notification Logic
      // Removed local checkReminders logic to avoid conflict with global service
      triggerNotification(reminder) {
        this.notificationText = this.generateCopywriting(reminder);
        this.currentNotificationId = reminder.id;
        this.showNotification = true;
      },
      generateCopywriting(reminder) {
        const style = reminder.style || "gentle";
        const title = reminder.title;
        if (style === "energetic")
          return `叮！${title} 时间到～短暂休息是为了更好地前进，赶紧行动吧！`;
        if (style === "simple")
          return `提醒：${title}，damn！man！孩子！要按时完成哦~`;
        return ` ${title} 到啦～备考再忙也要照顾好自己，加油！`;
      },
      closeNotification() {
        this.showNotification = false;
      },
      snooze() {
        uni.showToast({ title: "已推迟30分钟", icon: "none" });
        this.closeNotification();
      },
      markDone() {
        if (this.currentNotificationId)
          ;
        this.closeNotification();
      }
    }
  };
  function _sfc_render$7(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "header" }, [
        vue.createElementVNode("view", { class: "header-left" }, [
          vue.createElementVNode("text", { class: "subtitle" }, "有些小事，我帮你记着")
        ])
      ]),
      $data.reminderState.reminders.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "empty-state"
      }, [
        vue.createElementVNode("text", { class: "empty-icon" }, "🍃"),
        vue.createElementVNode("text", { class: "empty-text" }, "还没有提醒事项哦~"),
        vue.createElementVNode("text", { class: "empty-sub" }, "点击右上角添加，让我陪你一起备考"),
        vue.createElementVNode("view", {
          class: "fix-btn",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.fixDatabase && $options.fixDatabase(...args)),
          style: { "margin-top": "30px", "padding": "10px" }
        }, [
          vue.createElementVNode("text", { style: { "color": "#bbb", "font-size": "12px", "text-decoration": "underline" } }, "遇到报错？点击此处修复数据")
        ])
      ])) : (vue.openBlock(), vue.createElementBlock("scroll-view", {
        key: 1,
        class: "list",
        "scroll-y": "true"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.reminderState.reminders, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: vue.normalizeClass(["item-card", { "completed-card": !item.active }]),
              key: item.id,
              onClick: ($event) => $options.goToEdit(item),
              onLongpress: ($event) => $options.showDelete(item)
            }, [
              vue.createElementVNode("view", { class: "card-left" }, [
                vue.createElementVNode("view", { class: "time-box" }, [
                  vue.createElementVNode(
                    "text",
                    { class: "time-text" },
                    vue.toDisplayString($options.formatTime(item.time)),
                    1
                    /* TEXT */
                  ),
                  item.repeat_rule && item.repeat_rule !== "once" ? (vue.openBlock(), vue.createElementBlock(
                    "text",
                    {
                      key: 0,
                      class: "repeat-tag"
                    },
                    vue.toDisplayString($options.getRepeatText(item.repeat_rule)),
                    1
                    /* TEXT */
                  )) : vue.createCommentVNode("v-if", true)
                ]),
                vue.createElementVNode("view", { class: "title-box" }, [
                  vue.createElementVNode(
                    "text",
                    {
                      class: vue.normalizeClass(["item-title", { completed: !item.active }])
                    },
                    vue.toDisplayString(item.title),
                    3
                    /* TEXT, CLASS */
                  ),
                  item.tags ? (vue.openBlock(), vue.createElementBlock("view", {
                    key: 0,
                    class: "tags-row"
                  }, [
                    (vue.openBlock(true), vue.createElementBlock(
                      vue.Fragment,
                      null,
                      vue.renderList($options.getTags(item.tags), (tag, tIndex) => {
                        return vue.openBlock(), vue.createElementBlock(
                          "text",
                          {
                            class: "tag-chip",
                            key: tIndex
                          },
                          vue.toDisplayString(tag),
                          1
                          /* TEXT */
                        );
                      }),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : vue.createCommentVNode("v-if", true)
                ])
              ]),
              vue.createElementVNode("view", { class: "card-right" }, [
                vue.createElementVNode("switch", {
                  checked: item.active,
                  onChange: ($event) => $options.toggle(item.id),
                  color: "#FFB6C1",
                  style: { "transform": "scale(0.7)" }
                }, null, 40, ["checked", "onChange"])
              ])
            ], 42, ["onClick", "onLongpress"]);
          }),
          128
          /* KEYED_FRAGMENT */
        )),
        vue.createElementVNode("view", { style: { "height": "80px" } })
      ])),
      $data.showNotification ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "notification-modal",
        onClick: _cache[4] || (_cache[4] = (...args) => $options.closeNotification && $options.closeNotification(...args))
      }, [
        vue.createElementVNode("view", {
          class: "modal-content",
          onClick: _cache[3] || (_cache[3] = vue.withModifiers(() => {
          }, ["stop"]))
        }, [
          vue.createElementVNode("view", { class: "modal-header" }, [
            vue.createElementVNode("text", { class: "modal-icon" }, "🔔"),
            vue.createElementVNode("text", { class: "modal-title" }, "小提醒来啦～")
          ]),
          vue.createElementVNode(
            "text",
            { class: "modal-body" },
            vue.toDisplayString($data.notificationText),
            1
            /* TEXT */
          ),
          vue.createElementVNode("view", { class: "modal-actions" }, [
            vue.createElementVNode("view", {
              class: "modal-btn snooze",
              onClick: _cache[1] || (_cache[1] = (...args) => $options.snooze && $options.snooze(...args))
            }, "稍后提醒"),
            vue.createElementVNode("view", {
              class: "modal-btn done",
              onClick: _cache[2] || (_cache[2] = (...args) => $options.markDone && $options.markDone(...args))
            }, "我知道啦")
          ])
        ])
      ])) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode("view", {
        class: "add-btn-fixed",
        onClick: _cache[5] || (_cache[5] = (...args) => $options.goToAdd && $options.goToAdd(...args))
      }, [
        vue.createElementVNode("text", { class: "add-icon" }, "+")
      ])
    ]);
  }
  const PagesKaoyanReminderIndex = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["render", _sfc_render$7], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/reminder/index.vue"]]);
  const _sfc_main$7 = {
    data() {
      return {
        statusBarHeight: 20,
        isEdit: false,
        isSubmitting: false,
        reminderId: null,
        form: {
          title: "",
          time: "",
          repeat_rule: "once",
          custom_days: [],
          // Array of 0-6 (Sun-Sat) or 1-7 (Mon-Sun), let's use 0=Sun, 1=Mon...
          tags: [],
          style: "gentle",
          priority: "medium",
          // default
          active: true
        },
        repeatOptions: [
          { label: "仅一次", value: "once" },
          { label: "每天", value: "daily" },
          { label: "周一至周五", value: "workdays" },
          { label: "自定义", value: "custom" }
        ],
        weekDays: ["日", "一", "二", "三", "四", "五", "六"],
        // tagOptions removed
        styleOptions: [
          { label: "温柔陪伴", value: "gentle", desc: "暖心鼓励，如沐春风" },
          { label: "严格督促", value: "strict", desc: "直截了当，拒绝拖延" },
          { label: "幽默风趣", value: "humorous", desc: "轻松一笑，缓解压力" }
        ]
      };
    },
    onLoad(options) {
      if (options.id) {
        this.isEdit = true;
        this.reminderId = parseInt(options.id);
        this.loadReminderData();
      } else {
        const now = /* @__PURE__ */ new Date();
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        this.form.time = `${hours}:${minutes}`;
      }
    },
    methods: {
      loadReminderData() {
        const reminder = reminderState.reminders.find((r) => r.id === this.reminderId);
        if (reminder) {
          let customDays = [];
          if (reminder.repeat_rule && reminder.repeat_rule.startsWith("custom:")) {
            const daysStr = reminder.repeat_rule.split(":")[1];
            customDays = daysStr.split(",").map(Number);
          }
          this.form = {
            ...reminder,
            repeat_rule: reminder.repeat_rule.split(":")[0],
            // Handle 'custom:...'
            custom_days: customDays,
            tags: reminder.tags ? reminder.tags.split(",") : []
          };
        }
      },
      goBack() {
        uni.navigateBack();
      },
      onTimeChange(e) {
        this.form.time = e.detail.value;
      },
      onRepeatChange(e) {
        this.form.repeat_rule = this.repeatOptions[e.detail.value].value;
        if (this.form.repeat_rule === "custom" && this.form.custom_days.length === 0) {
          const today = (/* @__PURE__ */ new Date()).getDay();
          this.form.custom_days.push(today);
        }
      },
      getRepeatLabel(value) {
        const baseValue = value.split(":")[0];
        const option = this.repeatOptions.find((o) => o.value === baseValue);
        return option ? option.label : "仅一次";
      },
      toggleCustomDay(index) {
        const i = this.form.custom_days.indexOf(index);
        if (i > -1) {
          this.form.custom_days.splice(i, 1);
        } else {
          this.form.custom_days.push(index);
          this.form.custom_days.sort((a, b) => a - b);
        }
      },
      save() {
        if (this.isSubmitting)
          return;
        if (!this.form.title.trim()) {
          uni.showToast({ title: "请输入提醒事项", icon: "none" });
          return;
        }
        if (!this.form.time) {
          uni.showToast({ title: "请选择时间", icon: "none" });
          return;
        }
        if (this.form.repeat_rule === "custom" && this.form.custom_days.length === 0) {
          uni.showToast({ title: "请选择重复日期", icon: "none" });
          return;
        }
        this.isSubmitting = true;
        uni.showLoading({ title: "保存中..." });
        let finalRule = this.form.repeat_rule;
        if (finalRule === "custom") {
          finalRule = `custom:${this.form.custom_days.join(",")}`;
        }
        const payload = {
          ...this.form,
          repeat_rule: finalRule,
          tags: this.form.tags.join(",")
        };
        if (this.isEdit) {
          updateReminder(payload, () => {
            uni.showToast({ title: "更新成功", icon: "success" });
            setTimeout(() => uni.navigateBack(), 1e3);
          });
        } else {
          addReminder(payload, () => {
            uni.showToast({ title: "添加成功", icon: "success" });
            setTimeout(() => uni.navigateBack(), 1e3);
          });
        }
      },
      handleDelete() {
        uni.showModal({
          title: "确认删除",
          content: "确定要删除这个提醒吗？",
          success: (res) => {
            if (res.confirm) {
              deleteReminder(this.reminderId);
              uni.showToast({ title: "已删除", icon: "none" });
              setTimeout(() => uni.navigateBack(), 1e3);
            }
          }
        });
      }
    }
  };
  function _sfc_render$6(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode(
        "view",
        {
          class: "header",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 20 + "px" })
        },
        [
          vue.createElementVNode("view", {
            class: "header-left",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
          }, [
            vue.createElementVNode("text", { class: "back-icon" }, "<")
          ]),
          vue.createElementVNode(
            "text",
            { class: "title" },
            vue.toDisplayString($data.isEdit ? "编辑提醒" : "添加提醒"),
            1
            /* TEXT */
          ),
          vue.createElementVNode("view", {
            class: "header-right",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.save && $options.save(...args))
          }, [
            vue.createElementVNode("text", { class: "save-btn" }, "保存")
          ])
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode("scroll-view", {
        "scroll-y": "true",
        class: "form-content"
      }, [
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "提醒事项"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.form.title = $event),
              placeholder: "例如：喝杯水、休息一下...",
              "placeholder-class": "placeholder"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $data.form.title]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "提醒时间"),
          vue.createElementVNode("picker", {
            mode: "time",
            value: $data.form.time,
            onChange: _cache[3] || (_cache[3] = (...args) => $options.onTimeChange && $options.onTimeChange(...args))
          }, [
            vue.createElementVNode("view", { class: "picker-box" }, [
              vue.createElementVNode(
                "text",
                {
                  class: vue.normalizeClass(["picker-text", { "placeholder": !$data.form.time }])
                },
                vue.toDisplayString($data.form.time || "请选择时间"),
                3
                /* TEXT, CLASS */
              ),
              vue.createElementVNode("text", { class: "picker-arrow" }, ">")
            ])
          ], 40, ["value"])
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "重复规则"),
          vue.createElementVNode("picker", {
            mode: "selector",
            range: $data.repeatOptions,
            "range-key": "label",
            onChange: _cache[4] || (_cache[4] = (...args) => $options.onRepeatChange && $options.onRepeatChange(...args))
          }, [
            vue.createElementVNode("view", { class: "picker-box" }, [
              vue.createElementVNode(
                "text",
                { class: "picker-text" },
                vue.toDisplayString($options.getRepeatLabel($data.form.repeat_rule)),
                1
                /* TEXT */
              ),
              vue.createElementVNode("text", { class: "picker-arrow" }, ">")
            ])
          ], 40, ["range"]),
          $data.form.repeat_rule === "custom" ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "custom-days-box"
          }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.weekDays, (day, index) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: vue.normalizeClass(["day-item", { active: $data.form.custom_days && $data.form.custom_days.includes(index) }]),
                  key: index,
                  onClick: ($event) => $options.toggleCustomDay(index)
                }, vue.toDisplayString(day), 11, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "提醒风格"),
          vue.createElementVNode("view", { class: "style-container" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.styleOptions, (style) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: vue.normalizeClass(["style-item", { active: $data.form.style === style.value }]),
                  key: style.value,
                  onClick: ($event) => $data.form.style = style.value
                }, [
                  vue.createElementVNode(
                    "text",
                    { class: "style-name" },
                    vue.toDisplayString(style.label),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "style-desc" },
                    vue.toDisplayString(style.desc),
                    1
                    /* TEXT */
                  )
                ], 10, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        $data.isEdit ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "delete-box",
          onClick: _cache[5] || (_cache[5] = (...args) => $options.handleDelete && $options.handleDelete(...args))
        }, [
          vue.createElementVNode("text", { class: "delete-text" }, "删除此提醒")
        ])) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", { style: { "height": "40px" } })
      ])
    ]);
  }
  const PagesKaoyanReminderAdd = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["render", _sfc_render$6], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/reminder/add.vue"]]);
  function getPosts(userId, currentUserId, page, success, fail) {
    let url = `${API_BASE_URL}/social/posts?page=${page}&per_page=10`;
    if (userId != null) {
      url += `&user_id=${userId}`;
    }
    if (currentUserId != null) {
      url += `&current_user_id=${currentUserId}`;
    }
    uni.request({
      url,
      method: "GET",
      success: (res) => {
        if (res.statusCode == 200) {
          const data = res.data;
          if (success)
            success(data);
        } else {
          if (fail)
            fail("Failed to load posts");
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function createPost(userId, content, images, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/social/posts`,
      method: "POST",
      data: {
        user_id: userId,
        content,
        images
      },
      success: (res) => {
        if (res.statusCode == 201) {
          const data = res.data;
          if (success)
            success(data);
        } else {
          if (fail)
            fail("Failed to create post");
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function toggleLike(postId, userId, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/social/posts/${postId}/like`,
      method: "POST",
      data: {
        user_id: userId
      },
      success: (res) => {
        if (res.statusCode == 200) {
          if (success)
            success(res.data);
        } else {
          if (fail)
            fail("Action failed");
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function addComment(postId, userId, content, parentId, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/social/posts/${postId}/comments`,
      method: "POST",
      data: {
        user_id: userId,
        content,
        parent_id: parentId
      },
      success: (res) => {
        if (res.statusCode == 201) {
          const data = res.data;
          if (success)
            success(data);
        } else {
          if (fail)
            fail("Failed to add comment");
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  function deletePost(postId, success, fail) {
    uni.request({
      url: `${API_BASE_URL}/social/posts/${postId}`,
      method: "DELETE",
      success: (res) => {
        if (res.statusCode == 200) {
          if (success)
            success();
        } else {
          if (fail)
            fail("Delete failed");
        }
      },
      fail: (err) => {
        if (fail)
          fail("Network error");
      }
    });
  }
  const _imports_0$3 = "/static/UI/icon/launch.png";
  const _imports_1$1 = "/static/UI/icon/wait2.png";
  const _imports_2 = "/static/UI/icon/chat.png";
  const _imports_3$1 = "/static/UI/icon/send.png";
  const _sfc_main$6 = {
    data() {
      return {
        posts: [],
        currentUser: null,
        serverBase: SERVER_BASE_URL,
        page: 1,
        hasMore: true,
        isRefreshing: false,
        statusBarHeight: 0,
        // Comment section state
        expandedPostIndex: -1,
        currentComments: [],
        commentText: "",
        replyToCommentId: 0
      };
    },
    onShow() {
      checkLogin();
      this.currentUser = currentUser.value;
      if (this.posts.length == 0) {
        this.loadFeed(true);
      }
      this.statusBarHeight = uni.getSystemInfoSync().statusBarHeight;
    },
    methods: {
      loadFeed(refresh) {
        if (refresh) {
          this.page = 1;
          this.hasMore = true;
        }
        const currentUserId = this.currentUser != null ? this.currentUser.id : null;
        getPosts(null, currentUserId, this.page, (newPosts) => {
          if (refresh) {
            this.posts = newPosts;
            this.isRefreshing = false;
          } else {
            this.posts.push(...newPosts);
          }
          if (newPosts.length < 10) {
            this.hasMore = false;
          } else {
            this.page++;
          }
        }, (err) => {
          this.isRefreshing = false;
          uni.showToast({ title: err, icon: "none" });
        });
      },
      onRefresh() {
        this.isRefreshing = true;
        this.loadFeed(true);
      },
      onLoadMore() {
        if (this.hasMore) {
          this.loadFeed(false);
        }
      },
      goToCreatePost() {
        if (this.currentUser == null) {
          uni.showToast({ title: "请先登录", icon: "none" });
          return;
        }
        uni.navigateTo({ url: "/pages_kaoyan/social/post" });
      },
      goToUserProfile(userId) {
        uni.navigateTo({ url: `/pages_kaoyan/social/profile?id=${userId}` });
      },
      handleLike(post, index) {
        if (this.currentUser == null) {
          uni.showToast({ title: "请先登录", icon: "none" });
          return;
        }
        const originalLiked = post.is_liked;
        const originalCount = post.likes_count;
        post.is_liked = !originalLiked;
        post.likes_count = originalLiked ? post.likes_count - 1 : post.likes_count + 1;
        toggleLike(post.id, this.currentUser.id, (res) => {
        }, (err) => {
          post.is_liked = originalLiked;
          post.likes_count = originalCount;
          uni.showToast({ title: "操作失败", icon: "none" });
        });
      },
      showPostOptions(item) {
        const itemList = [];
        const isMine = this.currentUser != null && this.currentUser.id == item.user_id;
        if (isMine) {
          itemList.push("删除");
        } else {
          itemList.push("举报");
        }
        uni.showActionSheet({
          itemList,
          success: (res) => {
            if (isMine && res.tapIndex === 0) {
              this.handleDeletePost(item.id);
            } else if (!isMine && res.tapIndex === 0) {
              uni.showToast({ title: "已收到举报", icon: "none" });
            }
          }
        });
      },
      setReply(item, comment) {
        item.replyToId = comment.id;
        item.replyPlaceholder = `回复@${comment.user_nickname}`;
        this.$forceUpdate();
      },
      submitComment(item) {
        if (this.currentUser == null) {
          uni.showToast({ title: "请先登录", icon: "none" });
          return;
        }
        const text = item.tempComment;
        if (!text || text.trim() == "") {
          uni.showToast({ title: "内容不能为空", icon: "none" });
          return;
        }
        const replyId = item.replyToId > 0 ? item.replyToId : null;
        addComment(item.id, this.currentUser.id, text, replyId, (newComment) => {
          if (!item.comments)
            item.comments = [];
          item.comments.push(newComment);
          item.tempComment = "";
          item.replyToId = null;
          item.replyPlaceholder = "写评论...";
          item.comments_count++;
          uni.showToast({ title: "评论成功" });
        }, (err) => {
          uni.showToast({ title: err, icon: "none" });
        });
      },
      handleDeletePost(postId) {
        uni.showModal({
          title: "提示",
          content: "确定要删除这条动态吗？",
          success: (res) => {
            if (res.confirm) {
              deletePost(postId, () => {
                this.posts = this.posts.filter((p) => p.id != postId);
                uni.showToast({ title: "已删除" });
              }, (err) => {
                uni.showToast({ title: err, icon: "none" });
              });
            }
          }
        });
      },
      // Helpers
      formatTime(timeStr) {
        if (!timeStr)
          return "";
        return timeStr.substring(5, 16);
      },
      getImages(jsonStr) {
        try {
          const arr = JSON.parse(jsonStr);
          if (Array.isArray(arr)) {
            return arr;
          }
          return [];
        } catch (e) {
          return [];
        }
      },
      isVideo(path) {
        if (!path)
          return false;
        const lower = path.toLowerCase();
        return lower.endsWith(".mp4") || lower.endsWith(".mov") || lower.endsWith(".avi") || lower.endsWith(".m4v");
      },
      previewImage(jsonStr, current) {
        const urls = this.getImages(jsonStr).map((url) => this.serverBase + url);
        uni.previewImage({
          urls,
          current
        });
      }
    }
  };
  function _sfc_render$5(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode(
        "view",
        {
          class: "header",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 15 + "px" })
        },
        [
          vue.createElementVNode("text", { class: "title" }, "考研圈"),
          vue.createElementVNode("view", { class: "header-right" }, [
            vue.createElementVNode("view", {
              class: "icon-btn",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.goToCreatePost && $options.goToCreatePost(...args))
            }, [
              vue.createElementVNode("image", {
                src: _imports_0$3,
                class: "plus-icon"
              })
            ])
          ])
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode("scroll-view", {
        class: "feed-list",
        "scroll-y": "true",
        "show-scrollbar": "false",
        onScrolltolower: _cache[1] || (_cache[1] = (...args) => $options.onLoadMore && $options.onLoadMore(...args)),
        "refresher-enabled": "true",
        "refresher-triggered": $data.isRefreshing,
        onRefresherrefresh: _cache[2] || (_cache[2] = (...args) => $options.onRefresh && $options.onRefresh(...args)),
        style: vue.normalizeStyle({ height: "calc(100vh - " + ($data.statusBarHeight + 55) + "px)" })
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.posts, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "post-card",
              key: item.id
            }, [
              vue.createElementVNode("view", { class: "post-header" }, [
                vue.createElementVNode("view", {
                  class: "avatar-box",
                  onClick: vue.withModifiers(($event) => $options.goToUserProfile(item.user_id), ["stop"])
                }, [
                  item.user_avatar != null && item.user_avatar != "" ? (vue.openBlock(), vue.createElementBlock("image", {
                    key: 0,
                    class: "avatar-img",
                    src: $data.serverBase + item.user_avatar,
                    mode: "aspectFill"
                  }, null, 8, ["src"])) : (vue.openBlock(), vue.createElementBlock(
                    "text",
                    {
                      key: 1,
                      class: "avatar-text"
                    },
                    vue.toDisplayString(item.user_nickname.substring(0, 1)),
                    1
                    /* TEXT */
                  ))
                ], 8, ["onClick"]),
                vue.createElementVNode("view", { class: "user-info" }, [
                  vue.createElementVNode(
                    "text",
                    { class: "nickname" },
                    vue.toDisplayString(item.user_nickname),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "time" },
                    vue.toDisplayString($options.formatTime(item.created_at)),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", { style: { "flex": "1" } }),
                vue.createElementVNode("view", {
                  class: "more-btn",
                  onClick: vue.withModifiers(($event) => $options.showPostOptions(item), ["stop"])
                }, [
                  vue.createElementVNode("image", {
                    src: _imports_1$1,
                    class: "more-icon"
                  })
                ], 8, ["onClick"])
              ]),
              vue.createElementVNode(
                "text",
                { class: "post-content" },
                vue.toDisplayString(item.content),
                1
                /* TEXT */
              ),
              item.images != null && item.images != "[]" ? (vue.openBlock(), vue.createElementBlock("view", {
                key: 0,
                class: "image-grid"
              }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList($options.getImages(item.images), (img, imgIndex) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      class: "grid-img-wrapper",
                      key: imgIndex,
                      onClick: vue.withModifiers(($event) => $options.previewImage(item.images, imgIndex), ["stop"])
                    }, [
                      vue.createElementVNode("image", {
                        class: "grid-img",
                        src: $data.serverBase + img,
                        mode: "aspectFill"
                      }, null, 8, ["src"])
                    ], 8, ["onClick"]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : vue.createCommentVNode("v-if", true),
              vue.createElementVNode("view", { class: "post-footer" }, [
                vue.createElementVNode("view", {
                  class: "action-btn",
                  onClick: vue.withModifiers(($event) => $options.handleLike(item, index), ["stop"])
                }, [
                  vue.createElementVNode("image", {
                    class: "action-icon",
                    src: item.is_liked ? "/static/UI/icon/click2.png" : "/static/UI/icon/click.png"
                  }, null, 8, ["src"]),
                  vue.createElementVNode(
                    "text",
                    { class: "action-text" },
                    vue.toDisplayString(item.likes_count > 0 ? item.likes_count : "点赞"),
                    1
                    /* TEXT */
                  )
                ], 8, ["onClick"]),
                vue.createElementVNode("view", { class: "action-btn" }, [
                  vue.createElementVNode("image", {
                    class: "action-icon",
                    src: _imports_2
                  }),
                  vue.createElementVNode(
                    "text",
                    { class: "action-text" },
                    vue.toDisplayString(item.comments ? item.comments.length : 0),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              vue.createElementVNode("view", { class: "comment-section" }, [
                vue.createElementVNode("view", { class: "comment-list" }, [
                  (vue.openBlock(true), vue.createElementBlock(
                    vue.Fragment,
                    null,
                    vue.renderList(item.comments, (comment, cIndex) => {
                      return vue.openBlock(), vue.createElementBlock("view", {
                        class: "comment-item",
                        key: comment.id
                      }, [
                        vue.createElementVNode("text", {
                          class: "comment-user",
                          onClick: vue.withModifiers(($event) => $options.goToUserProfile(comment.user_id), ["stop"])
                        }, vue.toDisplayString(comment.user_nickname), 9, ["onClick"]),
                        comment.parent_id && comment.parent_user_nickname ? (vue.openBlock(), vue.createElementBlock(
                          vue.Fragment,
                          { key: 0 },
                          [
                            vue.createElementVNode("text", { class: "comment-reply-label" }, "回复"),
                            vue.createElementVNode("text", {
                              class: "comment-user",
                              onClick: vue.withModifiers(($event) => $options.goToUserProfile(comment.parent_user_id), ["stop"])
                            }, vue.toDisplayString(comment.parent_user_nickname), 9, ["onClick"])
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : vue.createCommentVNode("v-if", true),
                        vue.createElementVNode("text", {
                          class: "comment-content",
                          onClick: vue.withModifiers(($event) => $options.setReply(item, comment), ["stop"])
                        }, ": " + vue.toDisplayString(comment.content), 9, ["onClick"])
                      ]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ]),
                vue.createElementVNode("view", { class: "comment-input-box" }, [
                  vue.withDirectives(vue.createElementVNode("textarea", {
                    class: "comment-input",
                    placeholder: item.replyPlaceholder || "写出你的想法...",
                    "onUpdate:modelValue": ($event) => item.tempComment = $event,
                    "auto-height": true,
                    "show-confirm-bar": false,
                    maxlength: "200"
                  }, null, 8, ["placeholder", "onUpdate:modelValue"]), [
                    [vue.vModelText, item.tempComment]
                  ]),
                  vue.createElementVNode("view", {
                    class: "send-icon-btn",
                    onClick: ($event) => $options.submitComment(item)
                  }, [
                    vue.createElementVNode("image", {
                      src: _imports_3$1,
                      class: "send-icon"
                    })
                  ], 8, ["onClick"])
                ])
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        )),
        vue.createElementVNode("view", { class: "load-more" }, [
          vue.createElementVNode(
            "text",
            { class: "load-text" },
            vue.toDisplayString($data.hasMore ? "加载中..." : "没有更多了"),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { style: { "height": "50px" } })
      ], 44, ["refresher-triggered"])
    ]);
  }
  const PagesKaoyanSocialIndex = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["render", _sfc_render$5], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/social/index.vue"]]);
  const _imports_0$2 = "/static/UI/icon/photo.png";
  const _sfc_main$5 = {
    data() {
      return {
        content: "",
        images: [],
        // Local file paths
        uploadedImages: [],
        // Server paths
        isPublishing: false,
        statusBarHeight: 0
      };
    },
    onLoad() {
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
        this.statusBarHeight = sysInfo.statusBarHeight;
      }
    },
    methods: {
      goBack() {
        uni.navigateBack();
      },
      chooseImage() {
        uni.chooseImage({
          count: 9 - this.images.length,
          success: (res) => {
            this.images.push(...res.tempFilePaths);
          }
        });
      },
      deleteImage(index) {
        this.images.splice(index, 1);
      },
      previewImage(current) {
        uni.previewImage({
          urls: this.images,
          current: this.images[current]
          // current expects URL in some versions, or index. standard is index or url.
          // uni.previewImage current: current index (Number) or current url (String)
          // To be safe and consistent with previous simple impl:
        });
      },
      async submitPost() {
        if (this.content.trim() == "" && this.images.length == 0) {
          uni.showToast({ title: "内容不能为空", icon: "none" });
          return;
        }
        if (currentUser.value == null) {
          uni.showToast({ title: "请先登录", icon: "none" });
          return;
        }
        this.isPublishing = true;
        uni.showLoading({ title: "发布中..." });
        this.uploadedImages = [];
        try {
          for (const localPath of this.images) {
            const serverPath = await this.uploadImage(localPath);
            if (serverPath != "") {
              this.uploadedImages.push(serverPath);
            }
          }
          const imagesToSend = this.uploadedImages.slice();
          createPost(currentUser.value.id, this.content, imagesToSend, (post) => {
            uni.hideLoading();
            uni.showToast({ title: "发布成功" });
            setTimeout(() => {
              uni.navigateBack();
            }, 1e3);
          }, (err) => {
            uni.hideLoading();
            this.isPublishing = false;
            uni.showToast({ title: err, icon: "none" });
          });
        } catch (e) {
          uni.hideLoading();
          this.isPublishing = false;
          uni.showToast({ title: "图片上传失败", icon: "none" });
        }
      },
      // Helper to upload single image
      uploadImage(filePath) {
        return new Promise((resolve, reject) => {
          uni.uploadFile({
            url: `${API_BASE_URL}/social/upload`,
            filePath,
            name: "file",
            success: (res) => {
              if (res.statusCode == 200 || res.statusCode == 201) {
                try {
                  const data = JSON.parse(res.data);
                  const url = data.url;
                  resolve(url);
                } catch (e) {
                  formatAppLog("error", "at pages_kaoyan/social/post.vue:144", "JSON Parse error", e);
                  reject("Upload response error");
                }
              } else {
                formatAppLog("error", "at pages_kaoyan/social/post.vue:148", "Upload failed", res);
                reject(`Upload failed: ${res.statusCode}`);
              }
            },
            fail: (err) => {
              formatAppLog("error", "at pages_kaoyan/social/post.vue:153", "Network error", err);
              reject("Network error");
            }
          });
        });
      },
      isVideo(path) {
        return false;
      }
    }
  };
  function _sfc_render$4(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode(
        "view",
        {
          class: "navbar",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 10 + "px" })
        },
        [
          vue.createElementVNode("text", {
            class: "nav-cancel",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
          }, "取消"),
          vue.createElementVNode("text", { class: "nav-title" }, "写说说"),
          vue.createElementVNode("button", {
            class: "nav-publish",
            disabled: $data.isPublishing,
            onClick: _cache[1] || (_cache[1] = (...args) => $options.submitPost && $options.submitPost(...args))
          }, "发表", 8, ["disabled"])
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode("view", { class: "editor-area" }, [
        vue.withDirectives(vue.createElementVNode(
          "textarea",
          {
            class: "content-input",
            placeholder: "分享新鲜事...",
            "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.content = $event),
            maxlength: "1000",
            "show-confirm-bar": false
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.content]
        ]),
        vue.createElementVNode("view", { class: "image-grid" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.images, (img, index) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "grid-item",
                key: index
              }, [
                vue.createElementVNode("image", {
                  class: "preview-img",
                  src: img,
                  mode: "aspectFill",
                  onClick: ($event) => $options.previewImage(index)
                }, null, 8, ["src", "onClick"]),
                vue.createElementVNode("view", {
                  class: "delete-btn",
                  onClick: vue.withModifiers(($event) => $options.deleteImage(index), ["stop"])
                }, "×", 8, ["onClick"])
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          )),
          $data.images.length < 9 ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "grid-item add-btn",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.chooseImage && $options.chooseImage(...args))
          }, [
            vue.createElementVNode("image", {
              src: _imports_0$2,
              class: "add-icon-img"
            }),
            vue.createElementVNode("text", { class: "add-text" }, "照片")
          ])) : vue.createCommentVNode("v-if", true)
        ])
      ])
    ]);
  }
  const PagesKaoyanSocialPost = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$4], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/social/post.vue"]]);
  const _imports_0$1 = "/static/UI/icon/返回.png";
  const _sfc_main$4 = {
    data() {
      return {
        userId: null,
        user: null,
        posts: [],
        serverBase: SERVER_BASE_URL,
        statusBarHeight: 20
      };
    },
    onLoad(options) {
      if (options.id) {
        this.userId = parseInt(options.id);
        this.loadUserProfile();
        this.loadUserPosts();
      }
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
        this.statusBarHeight = sysInfo.statusBarHeight;
      }
    },
    methods: {
      goBack() {
        uni.navigateBack();
      },
      loadUserProfile() {
        uni.request({
          url: `${this.serverBase}/api/auth/profile/${this.userId}`,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              this.user = res.data;
            }
          }
        });
      },
      loadUserPosts() {
        getPosts(this.userId, null, 1, (posts) => {
          this.posts = posts;
        }, (err) => {
          formatAppLog("error", "at pages_kaoyan/social/profile.vue:103", err);
        });
      },
      getAvatarUrl(avatarPath) {
        if (!avatarPath)
          return "";
        if (avatarPath.startsWith("http"))
          return avatarPath;
        return this.serverBase + avatarPath;
      },
      formatTime(timeStr) {
        if (!timeStr)
          return "";
        return timeStr.substring(0, 16).replace("T", " ");
      },
      getImages(jsonStr) {
        try {
          const arr = JSON.parse(jsonStr);
          return Array.isArray(arr) ? arr : [];
        } catch (e) {
          return [];
        }
      },
      isVideo(path) {
        if (!path)
          return false;
        const lower = path.toLowerCase();
        return lower.endsWith(".mp4") || lower.endsWith(".mov") || lower.endsWith(".avi") || lower.endsWith(".m4v");
      },
      previewImage(jsonStr, current) {
        const urls = this.getImages(jsonStr).map((url) => this.serverBase + url);
        uni.previewImage({ urls, current });
      }
    }
  };
  function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("scroll-view", {
      class: "page-container",
      "scroll-y": "true"
    }, [
      vue.createElementVNode(
        "view",
        {
          class: "top-card",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 10 + "px" })
        },
        [
          vue.createElementVNode("view", { class: "top-bar" }, [
            vue.createElementVNode("view", {
              class: "back-btn",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
            }, [
              vue.createElementVNode("image", {
                src: _imports_0$1,
                class: "back-icon"
              })
            ]),
            vue.createElementVNode("view", { style: { "flex": "1" } })
          ]),
          vue.createElementVNode("view", { class: "user-info" }, [
            vue.createElementVNode("view", { class: "avatar-box" }, [
              $data.user && $data.user.avatar ? (vue.openBlock(), vue.createElementBlock("image", {
                key: 0,
                class: "avatar-img",
                src: $options.getAvatarUrl($data.user.avatar),
                mode: "aspectFill"
              }, null, 8, ["src"])) : (vue.openBlock(), vue.createElementBlock(
                "text",
                {
                  key: 1,
                  class: "avatar-text"
                },
                vue.toDisplayString($data.user ? $data.user.nickname.substring(0, 1) : "U"),
                1
                /* TEXT */
              ))
            ]),
            vue.createElementVNode("view", { class: "user-text" }, [
              vue.createElementVNode(
                "text",
                { class: "greeting" },
                vue.toDisplayString($data.user ? $data.user.nickname : "加载中..."),
                1
                /* TEXT */
              ),
              $data.user ? (vue.openBlock(), vue.createElementBlock("view", {
                key: 0,
                class: "tags-row"
              }, [
                $data.user.target_school ? (vue.openBlock(), vue.createElementBlock(
                  "text",
                  {
                    key: 0,
                    class: "tag"
                  },
                  vue.toDisplayString($data.user.target_school),
                  1
                  /* TEXT */
                )) : vue.createCommentVNode("v-if", true),
                $data.user.target_major ? (vue.openBlock(), vue.createElementBlock(
                  "text",
                  {
                    key: 1,
                    class: "tag"
                  },
                  vue.toDisplayString($data.user.target_major),
                  1
                  /* TEXT */
                )) : vue.createCommentVNode("v-if", true),
                $data.user.stage ? (vue.openBlock(), vue.createElementBlock(
                  "text",
                  {
                    key: 2,
                    class: "tag"
                  },
                  vue.toDisplayString($data.user.stage),
                  1
                  /* TEXT */
                )) : vue.createCommentVNode("v-if", true)
              ])) : vue.createCommentVNode("v-if", true)
            ])
          ]),
          vue.createElementVNode("view", { class: "quote-box" }, [
            vue.createElementVNode("text", { class: "quote-title" }, "个性签名"),
            vue.createElementVNode(
              "text",
              { class: "quote-content" },
              vue.toDisplayString($data.user && $data.user.signature ? $data.user.signature : "这个用户很懒，什么都没留下。"),
              1
              /* TEXT */
            )
          ])
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode("view", { class: "feed-section" }, [
        vue.createElementVNode("text", { class: "feed-title" }, "个人动态"),
        $data.posts.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "empty-feed"
        }, [
          vue.createElementVNode("text", null, "暂无动态")
        ])) : vue.createCommentVNode("v-if", true),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.posts, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "post-card",
              key: item.id
            }, [
              vue.createElementVNode("view", { class: "post-header" }, [
                vue.createElementVNode(
                  "text",
                  { class: "time" },
                  vue.toDisplayString($options.formatTime(item.created_at)),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "text",
                { class: "post-content" },
                vue.toDisplayString(item.content),
                1
                /* TEXT */
              ),
              item.images && item.images != "[]" ? (vue.openBlock(), vue.createElementBlock("view", {
                key: 0,
                class: "image-grid"
              }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList($options.getImages(item.images), (img, imgIndex) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      class: "grid-img-wrapper",
                      key: imgIndex,
                      onClick: vue.withModifiers(($event) => $options.previewImage(item.images, imgIndex), ["stop"])
                    }, [
                      vue.createElementVNode("image", {
                        class: "grid-img",
                        src: $data.serverBase + img,
                        mode: "aspectFill"
                      }, null, 8, ["src"])
                    ], 8, ["onClick"]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : vue.createCommentVNode("v-if", true)
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])
    ]);
  }
  const PagesKaoyanSocialProfile = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$3], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/social/profile.vue"]]);
  const _imports_0 = "/static/UI/icon/date.png";
  const _imports_1 = "/static/UI/icon/more.png";
  const _imports_3 = "/static/UI/icon/edit.png";
  const _imports_4 = "/static/UI/icon/exit.png";
  const _sfc_main$3 = {
    data() {
      return {
        user: null,
        currentDate: "",
        serverBase: SERVER_BASE_URL,
        statusBarHeight: 0,
        showSidebar: false
      };
    },
    onShow() {
      checkLogin();
      const user = currentUser.value;
      formatAppLog("log", "at pages_kaoyan/profile/index.vue:85", "Profile onShow user:", user);
      this.user = user;
      const now = /* @__PURE__ */ new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      this.currentDate = `${year}年${month}月${day}日`;
      this.statusBarHeight = uni.getSystemInfoSync().statusBarHeight;
    },
    methods: {
      fixSchema() {
        uni.request({
          url: `${this.serverBase}/api/auth/debug/update-schema`,
          method: "POST",
          success: (res) => {
            formatAppLog("log", "at pages_kaoyan/profile/index.vue:102", "Schema update:", res.data);
          }
        });
      },
      toggleSidebar() {
        this.fixSchema();
        this.showSidebar = !this.showSidebar;
      },
      closeSidebar() {
        this.showSidebar = false;
      },
      getAvatarUrl(avatarPath) {
        if (!avatarPath)
          return "";
        if (avatarPath.startsWith("blob:") || avatarPath.startsWith("file:")) {
          return avatarPath;
        }
        if (avatarPath.startsWith("http")) {
          return avatarPath;
        }
        return this.serverBase + avatarPath;
      },
      goToReminder() {
        this.closeSidebar();
        uni.navigateTo({ url: "/pages_kaoyan/reminder/index" });
      },
      goToEditProfile() {
        this.closeSidebar();
        uni.navigateTo({ url: "/pages_kaoyan/profile/edit" });
      },
      handleLogout() {
        this.closeSidebar();
        logout();
      },
      onAvatarClick() {
        uni.showActionSheet({
          itemList: ["更换头像"],
          success: (res) => {
            uni.chooseImage({
              count: 1,
              sourceType: ["album", "camera"],
              success: (imageRes) => {
                const tempFilePath = imageRes.tempFilePaths[0];
                uni.navigateTo({
                  url: `/pages_kaoyan/profile/crop?path=${tempFilePath}`
                });
              }
            });
          }
        });
      }
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("scroll-view", {
      class: "page-container",
      "scroll-y": "true"
    }, [
      vue.createElementVNode(
        "view",
        {
          class: "top-card",
          style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 20 + "px" })
        },
        [
          vue.createElementVNode("view", { class: "top-bar" }, [
            vue.createElementVNode("view", { class: "date-container" }, [
              vue.createElementVNode("image", {
                src: _imports_0,
                class: "calendar-icon"
              }),
              vue.createElementVNode(
                "text",
                { class: "date-text" },
                vue.toDisplayString($data.currentDate),
                1
                /* TEXT */
              )
            ]),
            vue.createElementVNode("view", {
              class: "notification-btn",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.toggleSidebar && $options.toggleSidebar(...args))
            }, [
              vue.createElementVNode("image", {
                src: _imports_1,
                class: "bell-icon"
              })
            ])
          ]),
          vue.createElementVNode("view", { class: "user-info" }, [
            vue.createElementVNode("view", {
              class: "avatar-box",
              onClick: _cache[1] || (_cache[1] = vue.withModifiers((...args) => $options.onAvatarClick && $options.onAvatarClick(...args), ["stop"]))
            }, [
              $data.user != null && $data.user.avatar != null ? (vue.openBlock(), vue.createElementBlock("image", {
                key: 0,
                class: "avatar-img",
                src: $options.getAvatarUrl($data.user.avatar),
                mode: "aspectFill"
              }, null, 8, ["src"])) : (vue.openBlock(), vue.createElementBlock(
                "text",
                {
                  key: 1,
                  class: "avatar-text"
                },
                vue.toDisplayString($data.user != null && $data.user.nickname != null ? $data.user.nickname.substring(0, 1) : "U"),
                1
                /* TEXT */
              ))
            ]),
            vue.createElementVNode("view", { class: "user-text" }, [
              vue.createElementVNode(
                "text",
                { class: "greeting" },
                "嗨, " + vue.toDisplayString($data.user != null && $data.user.nickname != null ? $data.user.nickname : "研友"),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "tags-row" }, [
                vue.createElementVNode(
                  "text",
                  { class: "tag" },
                  vue.toDisplayString($data.user != null && $data.user.target_school != null && $data.user.target_school != "" ? $data.user.target_school : "目标院校"),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "tag" },
                  vue.toDisplayString($data.user != null && $data.user.target_major != null && $data.user.target_major != "" ? $data.user.target_major : "目标专业"),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "tag" },
                  vue.toDisplayString($data.user != null && $data.user.stage != null && $data.user.stage != "" ? $data.user.stage : "备考阶段"),
                  1
                  /* TEXT */
                )
              ])
            ])
          ]),
          vue.createElementVNode("view", { class: "quote-box" }, [
            vue.createElementVNode("text", { class: "quote-title" }, "个性签名"),
            vue.createElementVNode(
              "text",
              { class: "quote-content" },
              vue.toDisplayString($data.user != null && $data.user.signature != null && $data.user.signature != "" ? $data.user.signature : "星光不问赶路人，时光不负有心人。"),
              1
              /* TEXT */
            )
          ])
        ],
        4
        /* STYLE */
      ),
      $data.showSidebar ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "sidebar-mask",
        onClick: _cache[2] || (_cache[2] = (...args) => $options.closeSidebar && $options.closeSidebar(...args))
      })) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode(
        "view",
        {
          class: vue.normalizeClass(["sidebar-panel", { "show": $data.showSidebar }])
        },
        [
          vue.createElementVNode(
            "view",
            {
              class: "sidebar-header",
              style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + 20 + "px" })
            },
            [
              vue.createElementVNode("text", { class: "sidebar-title" }, "设置")
            ],
            4
            /* STYLE */
          ),
          vue.createElementVNode("view", { class: "sidebar-menu" }, [
            vue.createElementVNode("view", {
              class: "sidebar-item",
              onClick: _cache[3] || (_cache[3] = (...args) => $options.goToReminder && $options.goToReminder(...args))
            }, [
              vue.createElementVNode("image", {
                src: _imports_2$3,
                class: "sidebar-icon"
              }),
              vue.createElementVNode("text", { class: "sidebar-text" }, "易忘提醒")
            ]),
            vue.createElementVNode("view", {
              class: "sidebar-item",
              onClick: _cache[4] || (_cache[4] = (...args) => $options.goToEditProfile && $options.goToEditProfile(...args))
            }, [
              vue.createElementVNode("image", {
                src: _imports_3,
                class: "sidebar-icon"
              }),
              vue.createElementVNode("text", { class: "sidebar-text" }, "编辑资料")
            ]),
            vue.createElementVNode("view", {
              class: "sidebar-item logout",
              onClick: _cache[5] || (_cache[5] = (...args) => $options.handleLogout && $options.handleLogout(...args))
            }, [
              vue.createElementVNode("image", {
                src: _imports_4,
                class: "sidebar-icon"
              }),
              vue.createElementVNode("text", { class: "sidebar-text" }, "退出登录")
            ])
          ])
        ],
        2
        /* CLASS */
      )
    ]);
  }
  const PagesKaoyanProfileIndex = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/profile/index.vue"]]);
  const _sfc_main$2 = {
    data() {
      return {
        nickname: "",
        targetSchool: "",
        targetMajor: "",
        stage: "",
        signature: "",
        examYear: null,
        stages: ["基础阶段", "强化阶段", "冲刺阶段"],
        examYears: [],
        serverBase: SERVER_BASE_URL
      };
    },
    onLoad() {
      const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
      for (let i = 0; i <= 10; i++) {
        this.examYears.push(currentYear + i);
      }
      const user = currentUser.value;
      if (user != null) {
        if (user.nickname != null) {
          this.nickname = user.nickname;
        }
        if (user.target_school != null) {
          this.targetSchool = user.target_school;
        }
        if (user.target_major != null) {
          this.targetMajor = user.target_major;
        }
        if (user.stage != null) {
          this.stage = user.stage;
        }
        if (user.signature != null) {
          this.signature = user.signature;
        }
        if (user.exam_year != null) {
          this.examYear = user.exam_year;
        }
      }
      this.fixSchema();
    },
    methods: {
      fixSchema() {
        uni.request({
          url: `${this.serverBase}/api/auth/debug/update-schema`,
          method: "POST",
          success: (res) => {
            formatAppLog("log", "at pages_kaoyan/profile/edit.vue:99", "Schema check:", res.data);
          }
        });
      },
      onStageChange(e) {
        const index = parseInt(e.detail.value);
        this.stage = this.stages[index];
      },
      onExamYearChange(e) {
        const index = parseInt(e.detail.value);
        this.examYear = this.examYears[index];
      },
      save() {
        if (currentUser.value == null)
          return;
        const user = currentUser.value;
        const data = {
          nickname: this.nickname,
          target_school: this.targetSchool,
          target_major: this.targetMajor,
          stage: this.stage,
          signature: this.signature,
          exam_year: this.examYear
        };
        updateProfile(user.id, data, (updatedUser) => {
          uni.showToast({ title: "保存成功" });
          setTimeout(() => {
            uni.navigateBack();
          }, 1e3);
        }, (msg) => {
          uni.showToast({ title: msg, icon: "none" });
        });
      }
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "form-item" }, [
        vue.createElementVNode("text", { class: "label" }, "昵称"),
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "input",
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $data.nickname = $event),
            placeholder: "请输入昵称"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.nickname]
        ])
      ]),
      vue.createElementVNode("view", { class: "form-item" }, [
        vue.createElementVNode("text", { class: "label" }, "目标院校"),
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "input",
            "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $data.targetSchool = $event),
            placeholder: "请输入目标院校"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.targetSchool]
        ])
      ]),
      vue.createElementVNode("view", { class: "form-item" }, [
        vue.createElementVNode("text", { class: "label" }, "目标专业"),
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "input",
            "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.targetMajor = $event),
            placeholder: "请输入目标专业"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.targetMajor]
        ])
      ]),
      vue.createElementVNode("view", { class: "form-item" }, [
        vue.createElementVNode("text", { class: "label" }, "备考阶段"),
        vue.createElementVNode("picker", {
          mode: "selector",
          range: $data.stages,
          onChange: _cache[3] || (_cache[3] = (...args) => $options.onStageChange && $options.onStageChange(...args))
        }, [
          vue.createElementVNode(
            "view",
            { class: "picker" },
            vue.toDisplayString($data.stage != null && $data.stage != "" ? $data.stage : "请选择阶段"),
            1
            /* TEXT */
          )
        ], 40, ["range"])
      ]),
      vue.createElementVNode("view", { class: "form-item" }, [
        vue.createElementVNode("text", { class: "label" }, "考研年份"),
        vue.createElementVNode("picker", {
          mode: "selector",
          range: $data.examYears,
          onChange: _cache[4] || (_cache[4] = (...args) => $options.onExamYearChange && $options.onExamYearChange(...args))
        }, [
          vue.createElementVNode(
            "view",
            { class: "picker" },
            vue.toDisplayString($data.examYear ? $data.examYear + "年" : "请选择考研年份"),
            1
            /* TEXT */
          )
        ], 40, ["range"])
      ]),
      vue.createElementVNode("view", { class: "form-item" }, [
        vue.createElementVNode("text", { class: "label" }, "个性签名"),
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "input",
            "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => $data.signature = $event),
            placeholder: "请输入个性签名"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.signature]
        ])
      ]),
      vue.createElementVNode("button", {
        class: "save-btn",
        onClick: _cache[6] || (_cache[6] = (...args) => $options.save && $options.save(...args))
      }, "保存")
    ]);
  }
  const PagesKaoyanProfileEdit = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/profile/edit.vue"]]);
  const _sfc_main$1 = {
    data() {
      return {
        tempFilePath: "",
        x: 0,
        y: 0,
        scale: 1,
        // Track latest values
        currentX: 0,
        currentY: 0,
        currentScale: 1
      };
    },
    onLoad(options) {
      if (options.path != null) {
        this.tempFilePath = options.path;
        const sysInfo = uni.getSystemInfoSync();
        const areaW = sysInfo.windowWidth;
        const areaH = sysInfo.windowHeight - 100;
        const boxSize = 250;
        this.x = (areaW - boxSize) / 2;
        this.y = (areaH - boxSize) / 2;
        this.scale = 1;
      }
    },
    methods: {
      onChange(e) {
        this.currentX = e.detail.x;
        this.currentY = e.detail.y;
      },
      onScale(e) {
        this.currentScale = e.detail.scale;
        this.currentX = e.detail.x;
        this.currentY = e.detail.y;
      },
      cancel() {
        uni.navigateBack();
      },
      save() {
        uni.showLoading({ title: "处理中..." });
        const query = uni.createSelectorQuery().in(this);
        query.select(".crop-circle").boundingClientRect((cropRect) => {
          if (!cropRect) {
            uni.hideLoading();
            return;
          }
          uni.createSelectorQuery().in(this).select(".target-image").boundingClientRect((imgRect) => {
            if (!imgRect) {
              uni.hideLoading();
              return;
            }
            const canvasSize = 500;
            const scaleFactor = canvasSize / cropRect.width;
            const drawX = (imgRect.left - cropRect.left) * scaleFactor;
            const drawY = (imgRect.top - cropRect.top) * scaleFactor;
            const drawW = imgRect.width * scaleFactor;
            const drawH = imgRect.height * scaleFactor;
            const ctx = uni.createCanvasContext("cropCanvas", this);
            ctx.setFillStyle("#FFFFFF");
            ctx.fillRect(0, 0, canvasSize, canvasSize);
            ctx.drawImage(this.tempFilePath, drawX, drawY, drawW, drawH);
            ctx.draw(false, () => {
              uni.canvasToTempFilePath({
                canvasId: "cropCanvas",
                width: canvasSize,
                height: canvasSize,
                destWidth: canvasSize,
                destHeight: canvasSize,
                success: (res) => {
                  this.upload(res.tempFilePath);
                },
                fail: (err) => {
                  formatAppLog("error", "at pages_kaoyan/profile/crop.vue:122", err);
                  uni.hideLoading();
                  uni.showToast({ title: "裁剪失败", icon: "none" });
                }
              }, this);
            });
          }).exec();
        }).exec();
      },
      upload(filePath) {
        uni.showLoading({ title: "上传中..." });
        uploadAvatar(filePath, (user) => {
          uni.hideLoading();
          uni.showToast({ title: "头像更新成功" });
          setTimeout(() => {
            uni.navigateBack();
          }, 1e3);
        }, (msg) => {
          uni.hideLoading();
          uni.showToast({ title: msg, icon: "none" });
        });
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "crop-area" }, [
        vue.createElementVNode("view", { class: "image-wrapper" }, [
          $data.tempFilePath ? (vue.openBlock(), vue.createElementBlock("image", {
            key: 0,
            class: "target-image",
            src: $data.tempFilePath,
            mode: "widthFix"
          }, null, 8, ["src"])) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("movable-area", { class: "movable-area" }, [
          vue.createElementVNode("movable-view", {
            class: "crop-movable-view",
            direction: "all",
            scale: "true",
            "scale-min": "0.5",
            "scale-max": "2.0",
            x: $data.x,
            y: $data.y,
            onChange: _cache[0] || (_cache[0] = (...args) => $options.onChange && $options.onChange(...args)),
            onScale: _cache[1] || (_cache[1] = (...args) => $options.onScale && $options.onScale(...args))
          }, [
            vue.createElementVNode("view", { class: "crop-circle" })
          ], 40, ["x", "y"])
        ])
      ]),
      vue.createElementVNode("view", { class: "footer" }, [
        vue.createElementVNode("button", {
          class: "btn cancel",
          onClick: _cache[2] || (_cache[2] = (...args) => $options.cancel && $options.cancel(...args))
        }, "取消"),
        vue.createElementVNode("button", {
          class: "btn save",
          onClick: _cache[3] || (_cache[3] = (...args) => $options.save && $options.save(...args))
        }, "保存")
      ]),
      vue.createElementVNode("canvas", {
        "canvas-id": "cropCanvas",
        style: { "position": "absolute", "width": "500px", "height": "500px", "left": "-9999px", "pointer-events": "none" }
      })
    ]);
  }
  const PagesKaoyanProfileCrop = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__file", "F:/Desktop/半成品/考研圈/new_front/pages_kaoyan/profile/crop.vue"]]);
  __definePage("pages_kaoyan/boot/index", PagesKaoyanBootIndex);
  __definePage("pages_kaoyan/splash/index", PagesKaoyanSplashIndex);
  __definePage("pages_kaoyan/launch/index", PagesKaoyanLaunchIndex);
  __definePage("pages_kaoyan/home/index", PagesKaoyanHomeIndex);
  __definePage("pages_kaoyan/note/index", PagesKaoyanNoteIndex);
  __definePage("pages_kaoyan/note/edit", PagesKaoyanNoteEdit);
  __definePage("pages_kaoyan/note/export", PagesKaoyanNoteExport);
  __definePage("pages_kaoyan/note/detail", PagesKaoyanNoteDetail);
  __definePage("pages_kaoyan/reminder/index", PagesKaoyanReminderIndex);
  __definePage("pages_kaoyan/reminder/add", PagesKaoyanReminderAdd);
  __definePage("pages_kaoyan/social/index", PagesKaoyanSocialIndex);
  __definePage("pages_kaoyan/social/post", PagesKaoyanSocialPost);
  __definePage("pages_kaoyan/social/profile", PagesKaoyanSocialProfile);
  __definePage("pages_kaoyan/profile/index", PagesKaoyanProfileIndex);
  __definePage("pages_kaoyan/profile/edit", PagesKaoyanProfileEdit);
  __definePage("pages_kaoyan/profile/crop", PagesKaoyanProfileCrop);
  const _sfc_main = {
    onLaunch: function() {
      formatAppLog("log", "at App.vue:6", "App Launch");
      startReminderService();
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:11", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:14", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "F:/Desktop/半成品/考研圈/new_front/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
