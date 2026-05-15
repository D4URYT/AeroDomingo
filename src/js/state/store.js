export const store = {
  data: null,
  role: "director_operaciones",
  authToken: "",
  currentUser: null,
  setData(nextData) {
    this.data = nextData;
    if (nextData?.currentUser) {
      this.currentUser = nextData.currentUser;
      this.role = nextData.currentUser.roleId;
    }
  },
  setRole(nextRole) {
    this.role = nextRole;
  },
  setAuthToken(nextToken) {
    this.authToken = nextToken;
  },
  setCurrentUser(nextUser) {
    this.currentUser = nextUser;
    this.role = nextUser?.roleId || "director_operaciones";
  }
};
